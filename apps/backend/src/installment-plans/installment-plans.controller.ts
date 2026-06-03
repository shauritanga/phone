import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { PaginationDto } from "../common/dto/pagination.dto";
import { JwtUser } from "../common/types/jwt-user.type";
import { CreateInstallmentPlanDto } from "./dto/create-installment-plan.dto";
import { InstallmentPlansService } from "./installment-plans.service";

@ApiTags("installment-plans")
@ApiBearerAuth()
@Controller("installment-plans")
export class InstallmentPlansController {
  constructor(private readonly service: InstallmentPlansService) {}

  @Post()
  create(@Body() dto: CreateInstallmentPlanDto, @CurrentUser() user: JwtUser) {
    return this.service.create(dto, user.sub);
  }

  @Get()
  findAll(@Query() query: PaginationDto) {
    return this.service.findAll(query);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.service.findOne(id);
  }

  @Post(":id/generate-schedule")
  generateSchedule(@Param("id") id: string, @CurrentUser() user: JwtUser) {
    return this.service.generateSchedule(id, user.sub);
  }

  @Get(":id/schedule")
  schedule(@Param("id") id: string) {
    return this.service.schedule(id);
  }
}
