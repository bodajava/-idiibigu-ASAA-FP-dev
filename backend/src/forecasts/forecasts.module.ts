import { Module } from '@nestjs/common';
import { ForecastsService } from './forecasts.service';
import { ForecastEngineService } from './forecast-engine.service';
import { ForecastsController } from './forecasts.controller';
import { NotificationsModule } from '../notifications/notifications.module';
import { CostingModule } from '../costing/costing.module';
import { ExchangeRatesModule } from '../exchange-rates/exchange-rates.module';
import { ApprovalsModule } from '../approvals/approvals.module';
import { CustomersModule } from '../customers/customers.module';

@Module({
  imports: [NotificationsModule, CostingModule, ExchangeRatesModule, ApprovalsModule, CustomersModule],
  controllers: [ForecastsController],
  providers: [ForecastsService, ForecastEngineService],
  exports: [ForecastsService, ForecastEngineService],
})
export class ForecastsModule {}
