import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, HttpCode,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  @Get()
  findByEventType(@Query('eventTypeId') eventTypeId: string) {
    return this.service.findByEventType(eventTypeId);
  }

  @Get('funnel')
  funnel(@Query('eventTypeId') eventTypeId: string) {
    return this.service.funnel(eventTypeId);
  }

  @Get('export')
  export(@Query('eventTypeId') eventTypeId: string) {
    return this.service.export(eventTypeId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id/status')
  @HttpCode(200)
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.service.updateStatus(id, status);
  }

  @Post(':id/anonymize')
  @HttpCode(200)
  anonymize(@Param('id') id: string) {
    return this.service.anonymize(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
