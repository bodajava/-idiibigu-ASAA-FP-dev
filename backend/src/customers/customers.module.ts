import { Module } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CustomersController } from './customers.controller';
import { CustomerSectorsService } from './customer-sectors.service';
import { CustomerSectorsController } from './customer-sectors.controller';
import { CustomerPriceListsService } from './customer-price-lists.service';
import { CustomerPriceListsController } from './customer-price-lists.controller';
import { CustomerMonthlyDiscountsService } from './customer-monthly-discounts.service';
import { CustomerMonthlyDiscountsController } from './customer-monthly-discounts.controller';
import { SectorMonthlyDiscountsService } from './sector-monthly-discounts.service';
import { SectorMonthlyDiscountsController } from './sector-monthly-discounts.controller';

@Module({
  controllers: [
    CustomersController,
    CustomerSectorsController,
    CustomerPriceListsController,
    CustomerMonthlyDiscountsController,
    SectorMonthlyDiscountsController,
  ],
  providers: [
    CustomersService,
    CustomerSectorsService,
    CustomerPriceListsService,
    CustomerMonthlyDiscountsService,
    SectorMonthlyDiscountsService,
  ],
  exports: [
    CustomersService,
    CustomerSectorsService,
    CustomerPriceListsService,
    CustomerMonthlyDiscountsService,
    SectorMonthlyDiscountsService,
  ],
})
export class CustomersModule {}
