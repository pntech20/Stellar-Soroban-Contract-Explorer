import { Controller, Get, Param } from '@nestjs/common';
import { ContractsService } from './contracts.service';

@Controller('contracts')
export class ContractsController {
  constructor(private readonly contracts: ContractsService) {}

  /** GET /api/contracts/:contractId */
  @Get(':contractId')
  getContractInfo(@Param('contractId') contractId: string) {
    return this.contracts.getContractInfo(contractId);
  }

  /** GET /api/contracts/:contractId/invocations */
  @Get(':contractId/invocations')
  getInvocations(@Param('contractId') contractId: string) {
    return this.contracts.getInvocations(contractId);
  }
}
