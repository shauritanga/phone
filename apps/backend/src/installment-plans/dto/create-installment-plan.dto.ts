import { Type } from "class-transformer";
import { IsDateString, IsInt, IsNumber, IsString, Min } from "class-validator";

export class CreateInstallmentPlanDto {
  @IsString()
  customerId: string;

  @IsString()
  deviceId: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  totalAmount: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  depositAmount: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  monthlyAmount: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  durationMonths: number;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;
}
