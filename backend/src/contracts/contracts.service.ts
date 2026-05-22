import { Injectable } from '@nestjs/common';
import { SorobanService } from '../soroban/soroban.service';
import { ContractInfo, DecodedInvocation } from '../types';

const HORIZON_URL = process.env.HORIZON_URL ?? 'https://horizon-testnet.stellar.org';

@Injectable()
export class ContractsService {
  constructor(private readonly soroban: SorobanService) {}

  async getContractInfo(contractId: string): Promise<ContractInfo> {
    const { wasmHash, ledger } = await this.soroban.getContractInstanceInfo(contractId);
    const createdAt = await this.getLedgerClosedAt(ledger);

    return {
      contractId,
      wasmHash,
      ledger,
      createdAt,
    };
  }

  async getInvocations(contractId: string): Promise<DecodedInvocation[]> {
    // TODO: query transaction history for this contract and decode each invocation's
    //       function name + args from the operation's InvokeHostFunction XDR
    throw new Error('Not implemented');
  }

  private async getLedgerClosedAt(ledger: number): Promise<string> {
    const response = await fetch(`${HORIZON_URL}/ledgers/${ledger}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch ledger ${ledger} from Horizon`);
    }

    const body = (await response.json()) as { closed_at?: string };
    if (!body.closed_at) {
      throw new Error(`Horizon response for ledger ${ledger} did not include closed_at`);
    }

    return body.closed_at;
  }
}
