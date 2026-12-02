import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class AppCacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AppCacheService.name);
  private redis: Redis | null = null;
  private readonly memoryCache = new Map<string, { value: string; expiresAt: number }>();

  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    const enabled = this.config.get<boolean>('redis.enabled');
    if (!enabled) {
      this.logger.log('Redis disabled (REDIS_ENABLED=false); using low-latency in-memory TTL cache fallback');
      return;
    }

    try {
      this.redis = new Redis({
        host: this.config.get<string>('redis.host') || '127.0.0.1',
        port: this.config.get<number>('redis.port') || 6379,
        password: this.config.get<string>('redis.password'),
        maxRetriesPerRequest: 2,
        lazyConnect: true,
      });
      await this.redis.connect();
      this.logger.log('Connected to Redis cache server');
    } catch (err) {
      this.logger.warn(`Redis connection unavailable (${(err as Error).message}); falling back to in-memory cache`);
      this.redis?.disconnect();
      this.redis = null;
    }
  }

  async onModuleDestroy() {
    if (this.redis) {
      await this.redis.quit();
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (this.redis) {
      const raw = await this.redis.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    }
    const item = this.memoryCache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      this.memoryCache.delete(key);
      return null;
    }
    return JSON.parse(item.value) as T;
  }

  async set(key: string, value: unknown, ttlSeconds = 120): Promise<void> {
    const serialized = JSON.stringify(value);
    if (this.redis) {
      await this.redis.set(key, serialized, 'EX', ttlSeconds);
      return;
    }
    this.memoryCache.set(key, {
      value: serialized,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  async del(key: string): Promise<void> {
    if (this.redis) {
      await this.redis.del(key);
      return;
    }
    this.memoryCache.delete(key);
  }

  async delByPrefix(prefix: string): Promise<void> {
    if (this.redis) {
      const keys = await this.redis.keys(`${prefix}*`);
      if (keys.length > 0) await this.redis.del(...keys);
      return;
    }
    for (const k of this.memoryCache.keys()) {
      if (k.startsWith(prefix)) this.memoryCache.delete(k);
    }
  }
}

