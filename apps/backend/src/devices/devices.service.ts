import { forwardRef, Inject, Injectable } from "@nestjs/common";
import { EnrollmentStatus, Prisma } from "@prisma/client";
import { AuditLogsService } from "../audit-logs/audit-logs.service";
import { paginationArgs, PaginationDto } from "../common/dto/pagination.dto";
import { LockCommandsService } from "../lock-commands/lock-commands.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateDeviceDto } from "./dto/create-device.dto";
import { RegisterTokenDto } from "./dto/register-token.dto";
import { UpdateDeviceDto } from "./dto/update-device.dto";

@Injectable()
export class DevicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogsService,
    @Inject(forwardRef(() => LockCommandsService))
    private readonly lockCommands: LockCommandsService
  ) {}

  async create(dto: CreateDeviceDto, actorId: string) {
    const device = await this.prisma.device.create({ data: dto });
    await this.audit.create({ actorId, action: "DEVICE_CREATED", entityType: "Device", entityId: device.id });
    return device;
  }

  async findAll(query: PaginationDto) {
    const { skip, take, page, limit } = paginationArgs(query);
    const where: Prisma.DeviceWhereInput = query.search
      ? {
          OR: [
            { imei: { contains: query.search, mode: "insensitive" } },
            { serialNumber: { contains: query.search, mode: "insensitive" } },
            { brand: { contains: query.search, mode: "insensitive" } },
            { model: { contains: query.search, mode: "insensitive" } }
          ]
        }
      : {};
    const [items, total] = await Promise.all([
      this.prisma.device.findMany({ where, include: { customer: true }, skip, take, orderBy: { createdAt: "desc" } }),
      this.prisma.device.count({ where })
    ]);
    return { items, meta: { page, limit, total } };
  }

  findOne(id: string) {
    return this.prisma.device.findUniqueOrThrow({
      where: { id },
      include: { customer: true, installmentPlans: { include: { schedules: true } }, lockCommands: { orderBy: { createdAt: "desc" } } }
    });
  }

  async update(id: string, dto: UpdateDeviceDto, actorId: string) {
    const device = await this.prisma.device.update({ where: { id }, data: dto });
    await this.audit.create({ actorId, action: "DEVICE_UPDATED", entityType: "Device", entityId: id });
    return device;
  }

  async registerToken(id: string, dto: RegisterTokenDto) {
    const device = await this.prisma.device.update({
      where: { id },
      data: {
        deviceToken: dto.deviceToken,
        fcmToken: dto.fcmToken,
        enrollmentStatus: EnrollmentStatus.ENROLLED,
        lastSeenAt: new Date()
      }
    });
    await this.audit.create({ action: "DEVICE_TOKEN_REGISTERED", entityType: "Device", entityId: id });
    return { id: device.id, enrollmentStatus: device.enrollmentStatus, lockStatus: device.lockStatus };
  }

  async heartbeat(id: string) {
    const device = await this.prisma.device.update({ where: { id }, data: { lastSeenAt: new Date() } });
    return { id: device.id, lastSeenAt: device.lastSeenAt, lockStatus: device.lockStatus };
  }

  async status(id: string) {
    const device = await this.prisma.device.findUniqueOrThrow({
      where: { id },
      include: { customer: true }
    });
    const overdueAmount = await this.lockCommands.getOverdueAmount(device.customerId, device.id);
    const nextDue = await this.prisma.installmentSchedule.findFirst({
      where: { plan: { deviceId: id, status: "ACTIVE" }, status: { not: "PAID" } },
      orderBy: { dueDate: "asc" }
    });
    const latestCommand = await this.prisma.lockCommand.findFirst({ where: { deviceId: id }, orderBy: { createdAt: "desc" } });
    return {
      customerStatus: device.customer.status,
      lockStatus: device.lockStatus,
      overdueAmount,
      nextDueDate: nextDue?.dueDate ?? null,
      latestCommand
    };
  }
}
