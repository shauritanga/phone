import { LockCommandStatus } from "@prisma/client";
import { IsEnum, IsOptional, IsString } from "class-validator";

export class AcknowledgeCommandDto {
  @IsEnum(LockCommandStatus)
  status: LockCommandStatus;

  @IsOptional()
  @IsString()
  message?: string;
}
