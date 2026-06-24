import { Controller, Get, Post, Body, Param, Query, HttpCode } from '@nestjs/common';
import { PublicService } from './public.service';
import { SubmitBookingDto } from './dto/submit-booking.dto';
import { TrackFunnelDto } from './dto/track-funnel.dto';

@Controller('public/event-types')
export class PublicController {
  constructor(private readonly service: PublicService) {}

  @Get(':slug')
  getEventType(@Param('slug') slug: string) {
    return this.service.getEventType(slug);
  }

  @Get(':slug/slots')
  getSlots(@Param('slug') slug: string, @Query('date') date: string) {
    return this.service.getSlots(slug, date);
  }

  @Post(':slug/track')
  @HttpCode(200)
  track(@Param('slug') slug: string, @Body() dto: TrackFunnelDto) {
    return this.service.track(slug, dto);
  }

  @Post(':slug/book')
  @HttpCode(201)
  book(@Param('slug') slug: string, @Body() dto: SubmitBookingDto) {
    return this.service.book(slug, dto);
  }
}
