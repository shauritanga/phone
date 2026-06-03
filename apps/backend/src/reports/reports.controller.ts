import { Controller, Get, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { PaginationDto } from "../common/dto/pagination.dto";
import { ReportsService } from "./reports.service";

@ApiTags("reports")
@ApiBearerAuth()
@Controller("reports")
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get("summary")
  summary() {
    return this.reportsService.summary();
  }

  @Get("overdue")
  overdue(@Query() query: PaginationDto) {
    return this.reportsService.overdue(query);
  }

  @Get("payments")
  payments(@Query() query: PaginationDto) {
    return this.reportsService.payments(query);
  }

  @Get("locked-devices")
  lockedDevices(@Query() query: PaginationDto) {
    return this.reportsService.lockedDevices(query);
  }
}
