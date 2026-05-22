import { Injectable } from '@nestjs/common';
import { SorobanService } from '../soroban/soroban.service';
import { ContractEventPage } from '../types';

export interface EventQuery {
  startLedger: number;
  limit: number;
  cursor?: string;
}

@Injectable()
export class EventsService {
  constructor(private readonly soroban: SorobanService) {}

  async getEvents(contractId: string, query: EventQuery): Promise<ContractEventPage> {
    const response = await this.soroban.getEvents(contractId, query);

    const events = response.events.map((ev) => ({
      id: ev.id,
      contractId: String(ev.contractId ?? contractId),
      topics: ev.topic.map((t) => this.soroban.decodeScVal(t)),
      data: this.soroban.decodeScVal(ev.value),
      ledger: ev.ledger,
      timestamp: ev.ledgerClosedAt,
      txHash: ev.txHash,
    }));

    return {
      events,
      nextCursor: response.nextCursor,
    };
  }
}
