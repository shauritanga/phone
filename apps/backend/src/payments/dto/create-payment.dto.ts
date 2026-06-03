import { Type } from "class-transformer";
import { IsDateString, IsNumber, IsOptional, IsString, Min } from "class-validator";

export class CreatePaymentDto {
  @IsString()
  customerId: string;

  @IsString()
  planId: string;

  @IsOptional()
  @IsString()
  scheduleId?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsString()
  paymentMethod: string;

  @IsString()
  referenceNumber: string;

  @IsDateString()
  paidAt: string;
}
