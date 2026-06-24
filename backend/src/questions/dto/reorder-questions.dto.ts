import { ArrayNotEmpty, IsArray, IsString } from 'class-validator';

export class ReorderQuestionsDto {
  @IsString()
  eventTypeId!: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  orderedIds!: string[];
}
