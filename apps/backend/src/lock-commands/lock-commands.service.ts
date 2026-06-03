import { BadRequestException, ForbiddenException, Injectable } from "@nestjs/common";
import { Decimal } from "@prisma/client/runtime/library";
import { EnrollmentStatus, LockCommandStatus, LockCommandType, LockStatus } from "@prisma/client";
import { AuditLogsService } from "../audit-logs/audit-logs.service";
import { PrismaService } from "../prisma/prisma.service";
import { AcknowledgeCommandDto } from "./dto/acknowledge-command.dto";

@Injectable()
export class LockCommandsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogsService
  ) {}

  async lock(deviceId: string, reason: string, actorId: string) {
    const device = await this.prisma.device.findUniqueOrThrow({
      where: { id: deviceId },
      include: { customer: true }
    });
    if (device.enrollmentStatus !== EnrollmentStatus.ENROLLED) throw new BadRequestException("Device is not enrolled");
    if (!device.customer.hasDeviceLockConsent || !device.customer.consentSignedAt) {
      throw new ForbiddenException("Customer has not signed device lock consent");
    }
    const overdueAmount = await this.getOverdueAmount(device.customerId, device.id);
    if (new Decimal(overdueAmount).lte(0)) throw new BadRequestException("No overdue amount for active plan");

    const command = await this.prisma.lockCommand.create({
      data: { deviceId, command: LockCommandType.LOCK, reason, issuedBy: actorId, status: LockCommandStatus.PENDING }
    });
    await this.prisma.device.update({ where: { id: deviceId }, data: { lockStatus: LockStatus.LOCKED } });
    await this.audit.create({
      actorId,
      action: "DEVICE_LOCK_COMMAND_CREATED",
      entityType: "Device",
      entityId: deviceId,
      metadata: { commandId: command.id, reason, overdueAmount }
    });
    return command;
  }

  async unlock(deviceId: string, reason: string, actorId: string) {
    const command = await this.prisma.lockCommand.create({
      data: { deviceId, command: LockCommandType.UNLOCK, reason, issuedBy: actorId, status: LockCommandStatus.PENDING }
    });
    await this.prisma.device.update({ where: { id: deviceId }, data: { lockStatus: LockStatus.UNLOCKED } });
    await this.audit.create({
      actorId,
      action: "DEVICE_UNLOCK_COMMAND_CREATED",
      entityType: "Device",
      entityId: deviceId,
      metadata: { commandId: command.id, reason }
    });
    return command;
  }

  commands(deviceId: string) {
    return this.prisma.lockCommand.findMany({ where: { deviceId }, orderBy: { createdAt: "desc" } });
  }

  async acknowledge(deviceId: string, commandId: string, dto: AcknowledgeCommandDto) {
    const existing = await this.prisma.lockCommand.findUniqueOrThrow({ where: { id: commandId } });
    if (existing.deviceId !== deviceId) throw new BadRequestException("Command does not belong to device");

    const command = await this.prisma.lockCommand.update({
      where: { id: commandId },
      data: {
        status: dto.status,
        acknowledgedAt: dto.status === LockCommandStatus.ACKNOWLEDGED ? new Date() : undefined
      }
    });
    await this.audit.create({
      action: "LOCK_COMMAND_ACKNOWLEDGED",
      entityType: "LockCommand",
      entityId: command.id,
      metadata: { status: dto.status, message: dto.message }
    });
    return command;
  }

  async getOverdueAmount(customerId: string, deviceId?: string) {
    const schedules = await this.prisma.installmentSchedule.findMany({
      where: {
        dueDate: { lt: new Date() },
        NOT: { status: "PAID" },
        plan: { customerId, status: "ACTIVE", ...(deviceId ? { deviceId } : {}) }
      }
    });
    return schedules
      .reduce((total, schedule) => total.plus(schedule.amountDue.minus(schedule.amountPaid)), new Decimal(0))
      .toFixed(2);
  }

  async autoUnlockIfCurrent(customerId: string, actorId: string) {
    const overdueAmount = await this.getOverdueAmount(customerId);
    if (new Decimal(overdueAmount).gt(0)) return [];

    const lockedDevices = await this.prisma.device.findMany({ where: { customerId, lockStatus: LockStatus.LOCKED } });
    const commands = [];
    for (const device of lockedDevices) {
      commands.push(await this.unlock(device.id, "Overdue balance fully paid", actorId));
    }
    return commands;
  }
}
