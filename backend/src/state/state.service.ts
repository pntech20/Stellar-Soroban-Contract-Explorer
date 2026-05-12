import { Injectable } from '@nestjs/common';
import { SorobanService } from '../soroban/soroban.service';
import { ContractStateEntry } from '@soroban-explorer/shared';

@Injectable()
export class StateService {
  constructor(private readonly soroban: SorobanService) {}

  async getContractState(contractId: string): Promise<ContractStateEntry[]> {
    // TODO: fetch all CONTRACT_DATA ledger entries for this contract,
    //       decode each key/value from XDR using scValToNative, tag with durability
    throw new Error('Not implemented');
  }
}
