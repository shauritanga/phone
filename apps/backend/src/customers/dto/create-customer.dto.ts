import { IsBoolean, IsDateString, IsEmail, IsOptional, IsString } from "class-validator";

export class CreateCustomerDto {
  @IsString()
  fullName: string;

  @IsString()
  phoneNumber: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  nationalId?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsBoolean()
  hasDeviceLockConsent?: boolean;

  @IsOptional()
  @IsDateString()
  consentSignedAt?: string;

  @IsOptional()
  @IsString()
  consentReference?: string;
}
