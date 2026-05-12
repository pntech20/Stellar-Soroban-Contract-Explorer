export interface ContractEvent {
  id: string;
  contractId: string;
  topics: string[];
  data: unknown;
  ledger: number;
  timestamp: string;
  txHash: string;
}
