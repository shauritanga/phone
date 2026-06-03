import { Module } from "@nestjs/common";
import { AuditLogsModule } from "../audit-logs/audit-logs.module";
import { InstallmentPlansController } from "./installment-plans.controller";
import { InstallmentPlansService } from "./installment-plans.service";

@Module({
  imports: [AuditLogsModule],
  controllers: [InstallmentPlansController],
  providers: [InstallmentPlansService],
  exports: [InstallmentPlansService]
})
export class InstallmentPlansModule {}
