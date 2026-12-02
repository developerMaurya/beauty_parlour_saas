import { Module } from '@nestjs/common';
import { PlatformController } from './platform.controller';
import { UploadService } from './upload.service';

@Module({
  controllers: [PlatformController],
  providers: [UploadService],
  exports: [UploadService],
})
export class PlatformModule {}

