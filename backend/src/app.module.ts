import { Module } from '@nestjs/common';
import { ContractsModule } from './contracts/contracts.module';
import { EventsModule } from './events/events.module';
import { StateModule } from './state/state.module';

@Module({
  imports: [ContractsModule, EventsModule, StateModule],
})
export class AppModule {}
