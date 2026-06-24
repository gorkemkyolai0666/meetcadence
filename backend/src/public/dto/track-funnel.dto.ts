import { IsEnum, IsOptional, IsString } from 'class-validator';
import { FunnelStage } from '@prisma/client';

export class TrackFunnelDto {
  @IsEnum(FunnelStage)
  stage!: FunnelStage;

  @IsOptional()
  @IsString()
  sessionId?: string;
}
