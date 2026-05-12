import { Injectable } from '@nestjs/common';
import { SorobanService } from '../soroban/soroban.service';
import { ContractEvent } from '@soroban-explorer/shared';

@Injectable()
export class EventsService {
  constructor(private readonly soroban: SorobanService) {}

  async getEvents(contractId: string, startLedger: number): Promise<ContractEvent[]> {
    // TODO: call soroban.getEvents, decode XDR topics and data into human-readable form
    throw new Error('Not implemented');
  }
}
