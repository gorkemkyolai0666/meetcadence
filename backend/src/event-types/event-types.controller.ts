import {
  Controller, Get, Post, Patch, Put, Delete, Body, Param, UseGuards, HttpCode,
} from '@nestjs/common';
import { EventTypesService } from './event-types.service';
import { CreateEventTypeDto } from './dto/create-event-type.dto';
import { UpdateEventTypeDto } from './dto/update-event-type.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('event-types')
@UseGuards(JwtAuthGuard)
export class EventTypesController {
  constructor(private readonly service: EventTypesService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateEventTypeDto) {
    return this.service.create(dto);
  }

  @Post(':id/duplicate')
  @HttpCode(201)
  duplicate(@Param('id') id: string) {
    return this.service.duplicate(id);
  }

  @Put(':id/assignments')
  @HttpCode(200)
  setAssignments(@Param('id') id: string, @Body('teamMemberIds') teamMemberIds: string[]) {
    return this.service.setAssignments(id, teamMemberIds ?? []);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateEventTypeDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
