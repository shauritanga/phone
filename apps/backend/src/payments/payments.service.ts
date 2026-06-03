import { forwardRef, Inject, Injectable } from "@nestjs/common";
import { Decimal } from "@prisma/client/runtime/library";
import { AuditLogsService } from "../audit-logs/audit-logs.service";
import { CustomersService } from "../customers/customers.service";
import { LockCommandsService } from "../lock-commands/lock-commands.service";
import { paginationArgs, PaginationDto } from "../common/dto/pagination.dto";
import { PrismaService } from "../prisma/prisma.service";
import { CreatePaymentDto } from "./dto/create-payment.dto";

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogsService,
    private readonly customers: CustomersService,
    @Inject(forwardRef(() => LockCommandsService))
    private readonly lockCommands: LockCommandsService
  ) {}

  async create(dto: CreatePaymentDto, actorId: string) {
    const payment = await this.prisma.$transaction(async (tx) => {
      const created = await tx.payment.create({
        data: {
          ...dto,
          paidAt: new Date(dto.paidAt),
          createdBy: actorId
        }
      });

      let remaining = new Decimal(dto.amount);
      const schedules = dto.scheduleId
        ? await tx.installmentSchedule.findMany({ where: { id: dto.scheduleId, planId: dto.planId } })
        : await tx.installmentSchedule.findMany({ where: { planId: dto.planId, status: { not: "PAID" } }, orderBy: { dueDate: "asc" } });

      for (const schedule of schedules) {
        if (remaining.lte(0)) break;
        const balance = schedule.amountDue.minus(schedule.amountPaid);
        const applied = balance.lt(remaining) ? balance : remaining;
        const amountPaid = schedule.amountPaid.plus(applied);
        const status = amountPaid.gte(schedule.amountDue) ? "PAID" : "PARTIAL";
        await tx.installmentSchedule.update({ where: { id: schedule.id }, data: { amountPaid, status } });
        remaining = remaining.minus(applied);
      }

      return created;
    });

    await this.markOverdue(dto.planId);
    await this.customers.refreshCustomerStatus(dto.customerId);
    await this.lockCommands.autoUnlockIfCurrent(dto.customerId, actorId);
    await this.audit.create({ actorId, action: "PAYMENT_RECORDED", entityType: "Payment", entityId: payment.id });
    return payment;
  }

  async markOverdue(planId: string) {
    await this.prisma.installmentSchedule.updateMany({
      where: { planId, dueDate: { lt: new Date() }, NOT: { status: "PAID" } },
      data: { status: "OVERDUE" }
    });
  }

  async findAll(query: PaginationDto) {
    const { skip, take, page, limit } = paginationArgs(query);
    const [items, total] = await Promise.all([
      this.prisma.payment.findMany({ skip, take, include: { customer: true, plan: true }, orderBy: { paidAt: "desc" } }),
      this.prisma.payment.count()
    ]);
    return { items, meta: { page, limit, total } };
  }

  async findByCustomer(customerId: string, query: PaginationDto) {
    const { skip, take, page, limit } = paginationArgs(query);
    const where = { customerId };
    const [items, total] = await Promise.all([
      this.prisma.payment.findMany({ where, skip, take, orderBy: { paidAt: "desc" } }),
      this.prisma.payment.count({ where })
    ]);
    return { items, meta: { page, limit, total } };
  }
}
