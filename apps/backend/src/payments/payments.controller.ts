import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { PaginationDto } from "../common/dto/pagination.dto";
import { JwtUser } from "../common/types/jwt-user.type";
import { CreatePaymentDto } from "./dto/create-payment.dto";
import { PaymentsService } from "./payments.service";

@ApiTags("payments")
@ApiBearerAuth()
@Controller()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post("payments")
  create(@Body() dto: CreatePaymentDto, @CurrentUser() user: JwtUser) {
    return this.paymentsService.create(dto, user.sub);
  }

  @Get("payments")
  findAll(@Query() query: PaginationDto) {
    return this.paymentsService.findAll(query);
  }

  @Get("customers/:id/payments")
  findByCustomer(@Param("id") id: string, @Query() query: PaginationDto) {
    return this.paymentsService.findByCustomer(id, query);
  }
}
