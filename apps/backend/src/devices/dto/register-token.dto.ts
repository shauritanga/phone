import { IsOptional, IsString } from "class-validator";

export class RegisterTokenDto {
  @IsString()
  deviceToken: string;

  @IsOptional()
  @IsString()
  fcmToken?: string;
}
