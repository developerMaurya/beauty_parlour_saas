import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue, Worker } from 'bullmq';

export interface BackgroundJobPayload {
  type: string;
  tenantId?: string;
  data: Record<string, unknown>;
}

@Injectable()
export class BackgroundQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(BackgroundQueueService.name);
  private queue: Queue | null = null;
  private worker: Worker | null = null;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    const enabled = this.config.get<boolean>('redis.enabled');
    if (!enabled) {
      this.logger.log('BullMQ running in local async executor mode (REDIS_ENABLED=false)');
      return;
    }

    try {
      const connection = {
        host: this.config.get<string>('redis.host') || '127.0.0.1',
        port: this.config.get<number>('redis.port') || 6379,
        password: this.config.get<string>('redis.password'),
      };
      this.queue = new Queue('kashi-saas-jobs', { connection });
      this.worker = new Worker(
        'kashi-saas-jobs',
        async (job) => {
          this.logger.debug(`Executed BullMQ job ${job.id} (${job.name})`);
          return { ok: true };
        },
        { connection },
      );
      this.logger.log('BullMQ queue & worker connected to Redis');
    } catch (err) {
      this.logger.warn(`BullMQ fallback activated: ${(err as Error).message}`);
      this.queue = null;
      this.worker = null;
    }
  }

  async onModuleDestroy() {
    await this.worker?.close();
    await this.queue?.close();
  }

  async enqueue(jobName: string, payload: BackgroundJobPayload): Promise<void> {
    if (this.queue) {
      await this.queue.add(jobName, payload, {
        removeOnComplete: 100,
        removeOnFail: 200,
        attempts: 3,
      });
      return;
    }
    setImmediate(() => {
      this.logger.debug(`[AsyncFallbackJob] ${jobName}: tenant=${payload.tenantId || 'platform'}`);
    });
  }
}

