import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Public } from "../common/decorators/public.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { DeviceTokenGuard } from "../common/guards/device-token.guard";
import { JwtUser } from "../common/types/jwt-user.type";
import { AcknowledgeCommandDto } from "./dto/acknowledge-command.dto";
import { CreateLockCommandDto } from "./dto/create-lock-command.dto";
import { LockCommandsService } from "./lock-commands.service";

@ApiTags("lock-commands")
@ApiBearerAuth()
@Controller("devices/:id")
export class LockCommandsController {
  constructor(private readonly service: LockCommandsService) {}

  @Roles(UserRole.ADMIN)
  @Post("lock")
  lock(@Param("id") deviceId: string, @Body() dto: CreateLockCommandDto, @CurrentUser() user: JwtUser) {
    return this.service.lock(deviceId, dto.reason, user.sub);
  }

  @Roles(UserRole.ADMIN)
  @Post("unlock")
  unlock(@Param("id") deviceId: string, @Body() dto: CreateLockCommandDto, @CurrentUser() user: JwtUser) {
    return this.service.unlock(deviceId, dto.reason, user.sub);
  }

  @Public()
  @UseGuards(DeviceTokenGuard)
  @Get("commands")
  commands(@Param("id") deviceId: string) {
    return this.service.commands(deviceId);
  }

  @Public()
  @UseGuards(DeviceTokenGuard)
  @Post("commands/:commandId/acknowledge")
  acknowledge(@Param("id") deviceId: string, @Param("commandId") commandId: string, @Body() dto: AcknowledgeCommandDto) {
    return this.service.acknowledge(deviceId, commandId, dto);
  }
}
