import { IsInt, IsString, Max, Min } from 'class-validator';

export class CreateAvailabilityRuleDto {
  @IsString()
  eventTypeId!: string;

  @IsInt()
  @Min(0)
  @Max(6)
  dayOfWeek!: number;

  @IsInt()
  @Min(0)
  @Max(1440)
  startMinutes!: number;

  @IsInt()
  @Min(0)
  @Max(1440)
  endMinutes!: number;
}
