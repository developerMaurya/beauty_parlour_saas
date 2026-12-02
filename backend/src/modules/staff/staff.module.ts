import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module';
import { StaffController } from './staff.controller';

@Module({
  imports: [AdminModule],
  controllers: [StaffController],
})
export class StaffModule {}

