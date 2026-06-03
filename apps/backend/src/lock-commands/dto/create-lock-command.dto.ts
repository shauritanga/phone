import { IsString, MinLength } from "class-validator";

export class CreateLockCommandDto {
  @IsString()
  @MinLength(3)
  reason: string;
}
