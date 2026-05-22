import { Injectable, NotFoundException } from '@nestjs/common';
import { SorobanRpc, xdr, Address, scValToNative } from '@stellar/stellar-sdk';

const RPC_URL = process.env.SOROBAN_RPC_URL ?? 'https://soroban-testnet.stellar.org';

@Injectable()
export class SorobanService {
  readonly rpc: SorobanRpc.Server;

  constructor() {
    this.rpc = new SorobanRpc.Server(RPC_URL);
  }

  async getContractWasmHash(contractId: string): Promise<string> {
    const info = await this.getContractInstanceInfo(contractId);
    return info.wasmHash;
  }

  async getContractInstanceInfo(contractId: string): Promise<{ wasmHash: string; ledger: number }> {
    const key = xdr.LedgerKey.contractData(
      new xdr.LedgerKeyContractData({
        contract: new Address(contractId).toScAddress(),
        key: xdr.ScVal.scvLedgerKeyContractInstance(),
        durability: xdr.ContractDataDurability.persistent(),
      }),
    );

    const { entries } = await this.rpc.getLedgerEntries(key);
    if (!entries.length) throw new NotFoundException(`Contract ${contractId} not found`);

    const entry = entries[0];
    const data = entry.val.contractData();
    const instance = data.val().instance();
    const ledger = entry.lastModifiedLedgerSeq;

    if (ledger === undefined) {
      throw new NotFoundException(`Ledger metadata for ${contractId} not found`);
    }

    return {
      wasmHash: instance.executable().wasmHash().toString('hex'),
      ledger,
    };
  }

  async getEvents(contractId: string, startLedger: number) {
    const response = await this.rpc.getEvents({
      startLedger,
      filters: [{ type: 'contract', contractIds: [contractId] }],
    });
    return response.events;
  }

  async getLedgerEntries(...keys: xdr.LedgerKey[]) {
    return this.rpc.getLedgerEntries(...keys);
  }

  decodeScVal(val: xdr.ScVal): unknown {
    return scValToNative(val);
  }
}
