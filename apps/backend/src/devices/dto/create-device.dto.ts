import { IsString } from "class-validator";

export class CreateDeviceDto {
  @IsString()
  customerId: string;

  @IsString()
  imei: string;

  @IsString()
  serialNumber: string;

  @IsString()
  brand: string;

  @IsString()
  model: string;
}
