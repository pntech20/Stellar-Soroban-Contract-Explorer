import { Injectable, NotFoundException } from '@nestjs/common';
import { Address, xdr } from '@stellar/stellar-sdk';
import { SorobanService } from '../soroban/soroban.service';
import { ContractStateEntry } from '@soroban-explorer/shared';

@Injectable()
export class StateService {
  constructor(private readonly soroban: SorobanService) {}

  async getContractState(contractId: string): Promise<ContractStateEntry[]> {
    // Fetch the contract instance entry which contains all persistent storage keys
    const instanceKey = xdr.LedgerKey.contractData(
      new xdr.LedgerKeyContractData({
        contract: new Address(contractId).toScAddress(),
        key: xdr.ScVal.scvLedgerKeyContractInstance(),
        durability: xdr.ContractDataDurability.persistent(),
      }),
    );

    const { entries } = await this.soroban.getLedgerEntries(instanceKey);
    if (!entries.length) throw new NotFoundException(`Contract ${contractId} not found`);

    const results: ContractStateEntry[] = [];

    for (const entry of entries) {
      const ledgerEntry = xdr.LedgerEntryData.fromXDR(entry.xdr, 'base64');
      const contractData = ledgerEntry.contractData();
      const durabilityXdr = contractData.durability();

      const durability = this.mapDurability(durabilityXdr);
      const key = this.soroban.decodeScVal(contractData.key());
      const val = contractData.val();

      // Instance storage holds a map of key/value pairs inside the instance
      if (val.switch() === xdr.ScValType.scvContractInstance()) {
        const storage = val.instance().storage() ?? [];
        for (const mapEntry of storage) {
          results.push({
            key: String(this.soroban.decodeScVal(mapEntry.key())),
            value: this.soroban.decodeScVal(mapEntry.val()),
            durability: 'instance',
            lastModifiedLedger: entry.lastModifiedLedgerSeq,
          });
        }
      } else {
        results.push({
          key: String(key),
          value: this.soroban.decodeScVal(val),
          durability,
          lastModifiedLedger: entry.lastModifiedLedgerSeq,
        });
      }
    }

    return results;
  }

  private mapDurability(
    d: xdr.ContractDataDurability,
  ): 'persistent' | 'temporary' | 'instance' {
    switch (d) {
      case xdr.ContractDataDurability.persistent(): return 'persistent';
      case xdr.ContractDataDurability.temporary(): return 'temporary';
      default: return 'persistent';
    }
  }
}
