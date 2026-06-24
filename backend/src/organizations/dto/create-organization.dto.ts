import { IsBoolean, IsEmail, IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { PlanTier } from '@prisma/client';

export class CreateOrganizationDto {
  @IsString()
  name!: string;

  @IsString()
  slug!: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsEnum(PlanTier)
  planTier?: PlanTier;

  @IsOptional()
  @IsString()
  timezone?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  maxEventTypes?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  monthlyBookingLimit?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  bookingCredits?: number;

  @IsOptional()
  @IsBoolean()
  brandingRemoved?: boolean;

  @IsOptional()
  @IsBoolean()
  analyticsEnabled?: boolean;
}
