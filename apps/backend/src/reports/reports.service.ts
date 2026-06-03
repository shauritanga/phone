import { Injectable } from "@nestjs/common";
import { Decimal } from "@prisma/client/runtime/library";
import { paginationArgs, PaginationDto } from "../common/dto/pagination.dto";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async summary() {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const [totalCustomers, activeInstallmentPlans, overdueCustomers, lockedDevices, monthPayments, schedules] = await Promise.all([
      this.prisma.customer.count(),
      this.prisma.installmentPlan.count({ where: { status: "ACTIVE" } }),
      this.prisma.customer.count({ where: { status: "OVERDUE" } }),
      this.prisma.device.count({ where: { lockStatus: "LOCKED" } }),
      this.prisma.payment.findMany({ where: { paidAt: { gte: monthStart } }, select: { amount: true } }),
      this.prisma.installmentSchedule.findMany({ where: { status: { not: "PAID" } }, select: { amountDue: true, amountPaid: true } })
    ]);

    const totalPaidThisMonth = monthPayments.reduce((sum, p) => sum.plus(p.amount), new Decimal(0)).toFixed(2);
    const outstandingBalance = schedules.reduce((sum, s) => sum.plus(s.amountDue.minus(s.amountPaid)), new Decimal(0)).toFixed(2);

    return { totalCustomers, activeInstallmentPlans, overdueCustomers, lockedDevices, totalPaidThisMonth, outstandingBalance };
  }

  async overdue(query: PaginationDto) {
    const { skip, take, page, limit } = paginationArgs(query);
    const where = { dueDate: { lt: new Date() }, NOT: { status: "PAID" as const } };
    const [items, total] = await Promise.all([
      this.prisma.installmentSchedule.findMany({ where, include: { plan: { include: { customer: true, device: true } } }, skip, take, orderBy: { dueDate: "asc" } }),
      this.prisma.installmentSchedule.count({ where })
    ]);
    return { items, meta: { page, limit, total } };
  }

  async payments(query: PaginationDto) {
    const { skip, take, page, limit } = paginationArgs(query);
    const [items, total] = await Promise.all([
      this.prisma.payment.findMany({ skip, take, include: { customer: true, plan: true }, orderBy: { paidAt: "desc" } }),
      this.prisma.payment.count()
    ]);
    return { items, meta: { page, limit, total } };
  }

  async lockedDevices(query: PaginationDto) {
    const { skip, take, page, limit } = paginationArgs(query);
    const where = { lockStatus: "LOCKED" as const };
    const [items, total] = await Promise.all([
      this.prisma.device.findMany({ where, skip, take, include: { customer: true }, orderBy: { updatedAt: "desc" } }),
      this.prisma.device.count({ where })
    ]);
    return { items, meta: { page, limit, total } };
  }
}
