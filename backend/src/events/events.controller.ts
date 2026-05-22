import { BadRequestException, Controller, Get, Param, Query } from '@nestjs/common';
import { EventsService } from './events.service';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

@Controller('contracts')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  /** GET /api/contracts/:contractId/events?startLedger=...&limit=...&cursor=... */
  @Get(':contractId/events')
  getEvents(
    @Param('contractId') contractId: string,
    @Query('startLedger') startLedger = '0',
    @Query('limit') limit = String(DEFAULT_LIMIT),
    @Query('cursor') cursor?: string,
  ) {
    const parsedStartLedger = this.parseNonNegativeInteger(startLedger, 'startLedger');
    const parsedLimit = Math.min(this.parsePositiveInteger(limit, 'limit'), MAX_LIMIT);

    return this.events.getEvents(contractId, {
      startLedger: parsedStartLedger,
      limit: parsedLimit,
      cursor,
    });
  }

  private parseNonNegativeInteger(value: string, field: string): number {
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < 0) {
      throw new BadRequestException(`${field} must be a non-negative integer`);
    }
    return parsed;
  }

  private parsePositiveInteger(value: string, field: string): number {
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < 1) {
      throw new BadRequestException(`${field} must be a positive integer`);
    }
    return parsed;
  }
}
