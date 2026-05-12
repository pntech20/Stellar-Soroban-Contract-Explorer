import { Injectable, NotFoundException } from '@nestjs/common';
import { Address, xdr } from '@stellar/stellar-sdk';
import { SorobanService } from '../soroban/soroban.service';
import { ContractStateEntry } from '../types';

@Injectable()
export class StateService {
  constructor(private readonly soroban: SorobanService) {}

  async getContractState(contractId: string): Promise<ContractStateEntry[]> {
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
      const contractData = entry.val.contractData();
      const durability = this.mapDurability(contractData.durability());
      const val = contractData.val();

      // Instance storage holds a map of key/value pairs inside the instance
      if (val.switch() === xdr.ScValType.scvContractInstance()) {
        const storage = val.instance().storage() ?? [];
        for (const mapEntry of storage) {
          results.push({
            key: String(this.soroban.decodeScVal(mapEntry.key())),
            value: this.soroban.decodeScVal(mapEntry.val()),
            durability: 'instance',
            lastModifiedLedger: entry.lastModifiedLedgerSeq ?? 0,
          });
        }
      } else {
        results.push({
          key: String(this.soroban.decodeScVal(contractData.key())),
          value: this.soroban.decodeScVal(val),
          durability,
          lastModifiedLedger: entry.lastModifiedLedgerSeq ?? 0,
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
