import { ConflictException, Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { AuditLogsService } from "../audit-logs/audit-logs.service";
import { paginationArgs, PaginationDto } from "../common/dto/pagination.dto";
import { PrismaService } from "../prisma/prisma.service";
import { CreateInstallmentPlanDto } from "./dto/create-installment-plan.dto";

@Injectable()
export class InstallmentPlansService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogsService
  ) {}

  async create(dto: CreateInstallmentPlanDto, actorId: string) {
    const plan = await this.prisma.installmentPlan.create({
      data: {
        customerId: dto.customerId,
        deviceId: dto.deviceId,
        totalAmount: dto.totalAmount,
        depositAmount: dto.depositAmount,
        monthlyAmount: dto.monthlyAmount,
        durationMonths: dto.durationMonths,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate)
      }
    });
    await this.audit.create({ actorId, action: "INSTALLMENT_PLAN_CREATED", entityType: "InstallmentPlan", entityId: plan.id });
    return plan;
  }

  async findAll(query: PaginationDto) {
    const { skip, take, page, limit } = paginationArgs(query);
    const where: Prisma.InstallmentPlanWhereInput = query.search
      ? { customer: { fullName: { contains: query.search, mode: "insensitive" } } }
      : {};
    const [items, total] = await Promise.all([
      this.prisma.installmentPlan.findMany({ where, include: { customer: true, device: true }, skip, take, orderBy: { createdAt: "desc" } }),
      this.prisma.installmentPlan.count({ where })
    ]);
    return { items, meta: { page, limit, total } };
  }

  findOne(id: string) {
    return this.prisma.installmentPlan.findUniqueOrThrow({
      where: { id },
      include: { customer: true, device: true, schedules: { orderBy: { dueDate: "asc" } } }
    });
  }

  async generateSchedule(id: string, actorId: string) {
    const plan = await this.prisma.installmentPlan.findUniqueOrThrow({ where: { id }, include: { schedules: true } });
    if (plan.schedules.length > 0) throw new ConflictException("Schedule already generated");

    const schedules = Array.from({ length: plan.durationMonths }, (_, index) => {
      const dueDate = new Date(plan.startDate);
      dueDate.setMonth(dueDate.getMonth() + index + 1);
      return {
        planId: plan.id,
        dueDate,
        amountDue: plan.monthlyAmount
      };
    });

    await this.prisma.installmentSchedule.createMany({ data: schedules });
    await this.audit.create({ actorId, action: "INSTALLMENT_SCHEDULE_GENERATED", entityType: "InstallmentPlan", entityId: id });
    return this.schedule(id);
  }

  schedule(id: string) {
    return this.prisma.installmentSchedule.findMany({ where: { planId: id }, orderBy: { dueDate: "asc" } });
  }
}
