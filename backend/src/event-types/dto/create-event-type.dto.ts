import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { EventTypeStatus, LocationType, SchedulingType } from '@prisma/client';

export class CreateEventTypeDto {
  @IsString()
  organizationId!: string;

  @IsOptional()
  @IsString()
  createdById?: string;

  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsEnum(EventTypeStatus)
  status?: EventTypeStatus;

  @IsOptional()
  @IsInt()
  @Min(5)
  durationMin?: number;

  @IsOptional()
  @IsEnum(LocationType)
  locationType?: LocationType;

  @IsOptional()
  @IsString()
  locationDetail?: string;

  @IsOptional()
  @IsEnum(SchedulingType)
  schedulingType?: SchedulingType;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  bufferBeforeMin?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  bufferAfterMin?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  minNoticeHours?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  dailyLimit?: number;

  @IsOptional()
  @IsInt()
  @Min(5)
  slotIntervalMin?: number;

  @IsOptional()
  @IsBoolean()
  requiresDeposit?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  depositAmount?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  reminderHours?: number;

  @IsOptional()
  @IsString()
  welcomeMessage?: string;

  @IsOptional()
  @IsString()
  confirmationMessage?: string;

  @IsOptional()
  @IsBoolean()
  kvkkRequired?: boolean;

  @IsOptional()
  @IsString()
  kvkkConsentText?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  retentionDays?: number;
}
