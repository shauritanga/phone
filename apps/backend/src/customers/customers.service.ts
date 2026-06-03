import { ConflictException, Injectable } from "@nestjs/common";
import { CustomerStatus } from "@prisma/client";
import { AuditLogsService } from "../audit-logs/audit-logs.service";
import { paginationArgs, PaginationDto } from "../common/dto/pagination.dto";
import { PrismaService } from "../prisma/prisma.service";
import { CreateCustomerDto } from "./dto/create-customer.dto";
import { UpdateCustomerDto } from "./dto/update-customer.dto";

@Injectable()
export class CustomersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogsService
  ) {}

  async create(dto: CreateCustomerDto, actorId: string, ipAddress?: string) {
    const customer = await this.prisma.customer.create({
      data: {
        ...dto,
        consentSignedAt: dto.consentSignedAt ? new Date(dto.consentSignedAt) : undefined
      }
    });
    await this.audit.create({ actorId, action: "CUSTOMER_CREATED", entityType: "Customer", entityId: customer.id, ipAddress });
    return customer;
  }

  async findAll(query: PaginationDto) {
    const { skip, take, page, limit } = paginationArgs(query);
    const where = query.search
      ? {
          OR: [
            { fullName: { contains: query.search, mode: "insensitive" as const } },
            { phoneNumber: { contains: query.search, mode: "insensitive" as const } },
            { email: { contains: query.search, mode: "insensitive" as const } }
          ]
        }
      : {};
    const [items, total] = await Promise.all([
      this.prisma.customer.findMany({ where, skip, take, orderBy: { createdAt: "desc" } }),
      this.prisma.customer.count({ where })
    ]);
    return { items, meta: { page, limit, total } };
  }

  findOne(id: string) {
    return this.prisma.customer.findUniqueOrThrow({
      where: { id },
      include: { devices: true, installmentPlans: { include: { schedules: true } } }
    });
  }

  async update(id: string, dto: UpdateCustomerDto, actorId: string) {
    const customer = await this.prisma.customer.update({
      where: { id },
      data: {
        ...dto,
        consentSignedAt: dto.consentSignedAt ? new Date(dto.consentSignedAt) : undefined
      }
    });
    await this.audit.create({ actorId, action: "CUSTOMER_UPDATED", entityType: "Customer", entityId: id });
    return customer;
  }

  async remove(id: string, actorId: string) {
    const dependentCount = await this.prisma.device.count({ where: { customerId: id } });
    const planCount = await this.prisma.installmentPlan.count({ where: { customerId: id } });
    if (dependentCount || planCount) throw new ConflictException("Customer has devices or installment plans");
    await this.prisma.customer.delete({ where: { id } });
    await this.audit.create({ actorId, action: "CUSTOMER_DELETED", entityType: "Customer", entityId: id });
    return { deleted: true };
  }

  async refreshCustomerStatus(customerId: string) {
    const overdueCount = await this.prisma.installmentSchedule.count({
      where: {
        plan: { customerId, status: "ACTIVE" },
        dueDate: { lt: new Date() },
        NOT: { status: "PAID" }
      }
    });
    const activePlanCount = await this.prisma.installmentPlan.count({ where: { customerId, status: "ACTIVE" } });
    const status = overdueCount > 0 ? CustomerStatus.OVERDUE : activePlanCount > 0 ? CustomerStatus.ACTIVE : CustomerStatus.COMPLETED;
    return this.prisma.customer.update({ where: { id: customerId }, data: { status } });
  }
}
