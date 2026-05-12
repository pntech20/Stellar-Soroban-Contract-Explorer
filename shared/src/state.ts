export interface ContractStateEntry {
  key: string;
  value: unknown;
  durability: 'persistent' | 'temporary' | 'instance';
  lastModifiedLedger: number;
}
