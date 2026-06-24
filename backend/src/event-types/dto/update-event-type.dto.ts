import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateEventTypeDto } from './create-event-type.dto';

export class UpdateEventTypeDto extends PartialType(
  OmitType(CreateEventTypeDto, ['organizationId', 'createdById'] as const),
) {}
