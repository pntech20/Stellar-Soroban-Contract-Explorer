import { Injectable } from '@nestjs/common';
import { xdr } from '@stellar/stellar-sdk';
import { SorobanService } from '../soroban/soroban.service';
import { ContractEvent } from '@soroban-explorer/shared';

@Injectable()
export class EventsService {
  constructor(private readonly soroban: SorobanService) {}

  async getEvents(contractId: string, startLedger: number): Promise<ContractEvent[]> {
    const raw = await this.soroban.getEvents(contractId, startLedger);

    return raw.map((ev) => ({
      id: ev.id,
      contractId: ev.contractId,
      topics: ev.topic.map((t) => this.soroban.decodeScVal(xdr.ScVal.fromXDR(t.toXDR()))),
      data: this.soroban.decodeScVal(xdr.ScVal.fromXDR(ev.value.toXDR())),
      ledger: ev.ledger,
      timestamp: ev.ledgerClosedAt,
      txHash: ev.txHash,
    })) as ContractEvent[];
  }
}
