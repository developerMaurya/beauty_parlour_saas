import { Module } from '@nestjs/common';
import { PublicGuestModule } from '../public/public-guest.module';
import { CustomerController } from './customer.controller';

@Module({
  imports: [PublicGuestModule],
  controllers: [CustomerController],
})
export class CustomerModule {}

