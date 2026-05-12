import { Injectable } from '@nestjs/common';
import { SorobanService } from '../soroban/soroban.service';
import { ContractEvent } from '../types';

@Injectable()
export class EventsService {
  constructor(private readonly soroban: SorobanService) {}

  async getEvents(contractId: string, startLedger: number): Promise<ContractEvent[]> {
    const raw = await this.soroban.getEvents(contractId, startLedger);

    return raw.map((ev) => ({
      id: ev.id,
      contractId: String(ev.contractId ?? contractId),
      topics: ev.topic.map((t) => this.soroban.decodeScVal(t)),
      data: this.soroban.decodeScVal(ev.value),
      ledger: ev.ledger,
      timestamp: ev.ledgerClosedAt,
      txHash: ev.txHash,
    }));
  }
}
