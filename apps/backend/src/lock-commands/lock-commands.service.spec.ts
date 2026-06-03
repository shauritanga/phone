import { BadRequestException, ForbiddenException } from "@nestjs/common";
import { EnrollmentStatus, LockCommandStatus, LockStatus } from "@prisma/client";
import { LockCommandsService } from "./lock-commands.service";

describe("LockCommandsService", () => {
  const audit = { create: jest.fn() };

  it("rejects locking when consent is missing", async () => {
    const prisma = {
      device: {
        findUniqueOrThrow: jest.fn().mockResolvedValue({
          id: "device-1",
          customerId: "customer-1",
          enrollmentStatus: EnrollmentStatus.ENROLLED,
          customer: { hasDeviceLockConsent: false, consentSignedAt: null }
        })
      }
    };
    const service = new LockCommandsService(prisma as never, audit as never);

    await expect(service.lock("device-1", "overdue", "admin-1")).rejects.toBeInstanceOf(ForbiddenException);
  });

  it("rejects locking when device is not enrolled", async () => {
    const prisma = {
      device: {
        findUniqueOrThrow: jest.fn().mockResolvedValue({
          id: "device-1",
          customerId: "customer-1",
          enrollmentStatus: EnrollmentStatus.PENDING,
          customer: { hasDeviceLockConsent: true, consentSignedAt: new Date() }
        })
      }
    };
    const service = new LockCommandsService(prisma as never, audit as never);

    await expect(service.lock("device-1", "overdue", "admin-1")).rejects.toBeInstanceOf(BadRequestException);
  });

  it("creates unlock commands and marks device unlocked", async () => {
    const prisma = {
      lockCommand: {
        create: jest.fn().mockResolvedValue({ id: "command-1", command: "UNLOCK" })
      },
      device: {
        update: jest.fn().mockResolvedValue({ id: "device-1", lockStatus: LockStatus.UNLOCKED })
      }
    };
    const service = new LockCommandsService(prisma as never, audit as never);

    await expect(service.unlock("device-1", "paid", "admin-1")).resolves.toEqual({ id: "command-1", command: "UNLOCK" });
    expect(prisma.device.update).toHaveBeenCalledWith({ where: { id: "device-1" }, data: { lockStatus: LockStatus.UNLOCKED } });
  });

  it("does not mutate commands that belong to another device", async () => {
    const prisma = {
      lockCommand: {
        findUniqueOrThrow: jest.fn().mockResolvedValue({ id: "command-1", deviceId: "device-2" }),
        update: jest.fn()
      }
    };
    const service = new LockCommandsService(prisma as never, audit as never);

    await expect(
      service.acknowledge("device-1", "command-1", { status: LockCommandStatus.ACKNOWLEDGED })
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.lockCommand.update).not.toHaveBeenCalled();
  });
});
