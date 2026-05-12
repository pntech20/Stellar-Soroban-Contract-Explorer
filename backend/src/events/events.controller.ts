import { Controller, Get, Param, Query } from '@nestjs/common';
import { EventsService } from './events.service';

@Controller('contracts')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  /** GET /api/contracts/:contractId/events?startLedger=... */
  @Get(':contractId/events')
  getEvents(
    @Param('contractId') contractId: string,
    @Query('startLedger') startLedger = '0',
  ) {
    return this.events.getEvents(contractId, Number(startLedger));
  }
}
