import { forwardRef, Module } from "@nestjs/common";
import { AuditLogsModule } from "../audit-logs/audit-logs.module";
import { LockCommandsModule } from "../lock-commands/lock-commands.module";
import { DeviceTokenGuard } from "../common/guards/device-token.guard";
import { DevicesController } from "./devices.controller";
import { DevicesService } from "./devices.service";

@Module({
  imports: [AuditLogsModule, forwardRef(() => LockCommandsModule)],
  controllers: [DevicesController],
  providers: [DevicesService, DeviceTokenGuard],
  exports: [DevicesService]
})
export class DevicesModule {}
