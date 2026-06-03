import { PartialType } from "@nestjs/swagger";
import { EnrollmentStatus, LockStatus } from "@prisma/client";
import { IsEnum, IsOptional, IsString } from "class-validator";
import { CreateDeviceDto } from "./create-device.dto";

export class UpdateDeviceDto extends PartialType(CreateDeviceDto) {
  @IsOptional()
  @IsString()
  fcmToken?: string;

  @IsOptional()
  @IsEnum(EnrollmentStatus)
  enrollmentStatus?: EnrollmentStatus;

  @IsOptional()
  @IsEnum(LockStatus)
  lockStatus?: LockStatus;
}
