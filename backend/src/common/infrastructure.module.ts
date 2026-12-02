import { Global, Module } from '@nestjs/common';
import { AppCacheService } from './cache/cache.service';
import { BackgroundQueueService } from './queue/queue.service';

@Global()
@Module({
  providers: [AppCacheService, BackgroundQueueService],
  exports: [AppCacheService, BackgroundQueueService],
})
export class InfrastructureModule {}

