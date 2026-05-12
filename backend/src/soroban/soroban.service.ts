import { Injectable } from '@nestjs/common';
import { SorobanRpc, Contract, xdr } from '@stellar/stellar-sdk';

const RPC_URL = process.env.SOROBAN_RPC_URL ?? 'https://soroban-testnet.stellar.org';

@Injectable()
export class SorobanService {
  private readonly rpc: SorobanRpc.Server;

  constructor() {
    this.rpc = new SorobanRpc.Server(RPC_URL);
  }

  async getContractData(contractId: string) {
    // TODO: fetch and decode contract instance storage
    throw new Error('Not implemented');
  }

  async getContractWasmHash(contractId: string): Promise<string> {
    // TODO: read CONTRACT_INSTANCE ledger entry and extract wasm hash
    throw new Error('Not implemented');
  }

  async getEvents(contractId: string, startLedger: number) {
    // TODO: call rpc.getEvents with contractId filter and decode topics/data from XDR
    throw new Error('Not implemented');
  }

  async getLedgerEntries(keys: xdr.LedgerKey[]) {
    return this.rpc.getLedgerEntries(...keys);
  }
}
