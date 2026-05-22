import { Injectable, NotFoundException } from '@nestjs/common';
import { SorobanRpc, xdr, Address, scValToNative } from '@stellar/stellar-sdk';
import type { EventQuery } from '../events/events.service';

const RPC_URL = process.env.SOROBAN_RPC_URL ?? 'https://soroban-testnet.stellar.org';

interface SorobanEventResponse {
  events: Array<{
    id: string;
    contractId?: string;
    topic: xdr.ScVal[];
    value: xdr.ScVal;
    ledger: number;
    ledgerClosedAt: string;
    txHash: string;
    pagingToken?: string;
  }>;
  latestLedger?: number;
}

@Injectable()
export class SorobanService {
  readonly rpc: SorobanRpc.Server;

  constructor() {
    this.rpc = new SorobanRpc.Server(RPC_URL);
  }

  async getContractWasmHash(contractId: string): Promise<string> {
    const key = xdr.LedgerKey.contractData(
      new xdr.LedgerKeyContractData({
        contract: new Address(contractId).toScAddress(),
        key: xdr.ScVal.scvLedgerKeyContractInstance(),
        durability: xdr.ContractDataDurability.persistent(),
      }),
    );

    const { entries } = await this.rpc.getLedgerEntries(key);
    if (!entries.length) throw new NotFoundException(`Contract ${contractId} not found`);

    const data = entries[0].val.contractData();
    const instance = data.val().instance();
    return instance.executable().wasmHash().toString('hex');
  }

  async getEvents(contractId: string, query: EventQuery) {
    const response = (await this.rpc.getEvents({
      startLedger: query.startLedger,
      limit: query.limit,
      cursor: query.cursor,
      filters: [{ type: 'contract', contractIds: [contractId] }],
    })) as SorobanEventResponse;

    return {
      events: response.events,
      nextCursor:
        response.events.length === query.limit
          ? response.events[response.events.length - 1]?.pagingToken
          : undefined,
    };
  }

  async getLedgerEntries(...keys: xdr.LedgerKey[]) {
    return this.rpc.getLedgerEntries(...keys);
  }

  decodeScVal(val: xdr.ScVal): unknown {
    return scValToNative(val);
  }
}
