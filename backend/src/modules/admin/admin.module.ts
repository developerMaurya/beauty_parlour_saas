import { Module } from '@nestjs/common';
import { AdminCoreController } from './admin-core.controller';
import { AdminOpsController } from './admin-ops.controller';
import { AdminService } from './admin.service';

@Module({
  controllers: [AdminCoreController, AdminOpsController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}

