import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { EnrollmentStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class DeviceTokenGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const deviceId = request.params.id as string | undefined;
    const token = request.headers["x-device-token"] as string | string[] | undefined;
    const deviceToken = Array.isArray(token) ? token[0] : token;
    if (!deviceId || !deviceToken) throw new UnauthorizedException("Missing device token");

    const device = await this.prisma.device.findFirst({
      where: {
        id: deviceId,
        deviceToken,
        enrollmentStatus: EnrollmentStatus.ENROLLED
      },
      select: { id: true }
    });
    if (!device) throw new UnauthorizedException("Invalid device token");

    request.device = { id: device.id };
    return true;
  }
}
