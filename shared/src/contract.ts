export interface ContractInfo {
  contractId: string;
  wasmHash: string;
  createdAt: string;
  ledger: number;
}

export interface DecodedInvocation {
  functionName: string;
  args: Record<string, unknown>;
  result: unknown;
  txHash: string;
  ledger: number;
  timestamp: string;
}
