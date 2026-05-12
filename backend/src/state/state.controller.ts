import { Controller, Get, Param } from '@nestjs/common';
import { StateService } from './state.service';

@Controller('contracts')
export class StateController {
  constructor(private readonly state: StateService) {}

  /** GET /api/contracts/:contractId/state */
  @Get(':contractId/state')
  getState(@Param('contractId') contractId: string) {
    return this.state.getContractState(contractId);
  }
}
