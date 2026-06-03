import { forwardRef, Module } from "@nestjs/common";
import { AuditLogsModule } from "../audit-logs/audit-logs.module";
import { CustomersModule } from "../customers/customers.module";
import { LockCommandsModule } from "../lock-commands/lock-commands.module";
import { PaymentsController } from "./payments.controller";
import { PaymentsService } from "./payments.service";

@Module({
  imports: [AuditLogsModule, CustomersModule, forwardRef(() => LockCommandsModule)],
  controllers: [PaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService]
})
export class PaymentsModule {}
