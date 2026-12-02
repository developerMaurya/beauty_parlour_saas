import { Module } from '@nestjs/common';
import { PublicGuestController } from './public-guest.controller';
import { PublicGuestService } from './public-guest.service';

@Module({
  controllers: [PublicGuestController],
  providers: [PublicGuestService],
  exports: [PublicGuestService],
})
export class PublicGuestModule {}

