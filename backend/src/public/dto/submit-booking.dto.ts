import { Type } from 'class-transformer';
import {
  IsArray, IsBoolean, IsEmail, IsISO8601, IsOptional, IsString, ValidateNested,
} from 'class-validator';

export class BookingAnswerInputDto {
  @IsString()
  questionId!: string;

  @IsOptional()
  @IsString()
  value?: string;
}

export class SubmitBookingDto {
  @IsString()
  inviteeName!: string;

  @IsEmail()
  inviteeEmail!: string;

  @IsOptional()
  @IsString()
  inviteePhone?: string;

  @IsISO8601()
  startsAt!: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsBoolean()
  kvkkConsent?: boolean;

  @IsOptional()
  @IsString()
  source?: string;

  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BookingAnswerInputDto)
  answers?: BookingAnswerInputDto[];
}
