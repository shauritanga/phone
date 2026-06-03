import { UnauthorizedException } from "@nestjs/common";
import { DeviceTokenGuard } from "./device-token.guard";

describe("DeviceTokenGuard", () => {
  const context = (params: Record<string, string>, headers: Record<string, string>) =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({ params, headers })
      })
    }) as never;

  it("rejects missing X-Device-Token", async () => {
    const prisma = { device: { findFirst: jest.fn() } };
    const guard = new DeviceTokenGuard(prisma as never);

    await expect(guard.canActivate(context({ id: "device-1" }, {}))).rejects.toBeInstanceOf(UnauthorizedException);
    expect(prisma.device.findFirst).not.toHaveBeenCalled();
  });

  it("rejects invalid tokens", async () => {
    const prisma = { device: { findFirst: jest.fn().mockResolvedValue(null) } };
    const guard = new DeviceTokenGuard(prisma as never);

    await expect(
      guard.canActivate(context({ id: "device-1" }, { "x-device-token": "bad-token" }))
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it("accepts a matching enrolled device token", async () => {
    const prisma = { device: { findFirst: jest.fn().mockResolvedValue({ id: "device-1" }) } };
    const guard = new DeviceTokenGuard(prisma as never);

    await expect(guard.canActivate(context({ id: "device-1" }, { "x-device-token": "device-token" }))).resolves.toBe(
      true
    );
    expect(prisma.device.findFirst).toHaveBeenCalledWith({
      where: { id: "device-1", deviceToken: "device-token", enrollmentStatus: "ENROLLED" },
      select: { id: true }
    });
  });
});
