import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { AuthModule } from "./auth/auth.module";
import { JwtAuthGuard } from "./common/guards/jwt-auth.guard";
import { RolesGuard } from "./common/guards/roles.guard";
import { AuditLogsModule } from "./audit-logs/audit-logs.module";
import { CustomersModule } from "./customers/customers.module";
import { DevicesModule } from "./devices/devices.module";
import { InstallmentPlansModule } from "./installment-plans/installment-plans.module";
import { LockCommandsModule } from "./lock-commands/lock-commands.module";
import { NotificationsModule } from "./notifications/notifications.module";
import { PaymentsModule } from "./payments/payments.module";
import { PrismaModule } from "./prisma/prisma.module";
import { ReportsModule } from "./reports/reports.module";
import { UsersModule } from "./users/users.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuditLogsModule,
    AuthModule,
    UsersModule,
    CustomersModule,
    DevicesModule,
    InstallmentPlansModule,
    PaymentsModule,
    LockCommandsModule,
    NotificationsModule,
    ReportsModule
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard }
  ]
})
export class AppModule {}
