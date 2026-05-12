import { Injectable } from '@nestjs/common';
import { SorobanService } from '../soroban/soroban.service';
import { ContractInfo, DecodedInvocation } from '@soroban-explorer/shared';

@Injectable()
export class ContractsService {
  constructor(private readonly soroban: SorobanService) {}

  async getContractInfo(contractId: string): Promise<ContractInfo> {
    // TODO: fetch contract instance, extract wasmHash and creation ledger
    throw new Error('Not implemented');
  }

  async getInvocations(contractId: string): Promise<DecodedInvocation[]> {
    // TODO: query transaction history for this contract and decode each invocation's
    //       function name + args from the operation's InvokeHostFunction XDR
    throw new Error('Not implemented');
  }
}
