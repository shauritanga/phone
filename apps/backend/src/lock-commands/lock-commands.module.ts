import { Module } from "@nestjs/common";
import { AuditLogsModule } from "../audit-logs/audit-logs.module";
import { DeviceTokenGuard } from "../common/guards/device-token.guard";
import { LockCommandsController } from "./lock-commands.controller";
import { LockCommandsService } from "./lock-commands.service";

@Module({
  imports: [AuditLogsModule],
  controllers: [LockCommandsController],
  providers: [LockCommandsService, DeviceTokenGuard],
  exports: [LockCommandsService]
})
export class LockCommandsModule {}
