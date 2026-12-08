import { Module } from '@nestjs/common';
import { VerticalsController } from './verticals.controller';
import { VerticalsService } from './verticals.service';
import { VerticalsOpsController } from './verticals-ops.controller';
import { VerticalsOpsService } from './verticals-ops.service';

@Module({
  controllers: [VerticalsController, VerticalsOpsController],
  providers: [VerticalsService, VerticalsOpsService],
  exports: [VerticalsService, VerticalsOpsService],
})
export class VerticalsModule {}

