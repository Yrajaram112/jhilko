import { BadRequestException, Injectable, Inject } from '@nestjs/common';
import { CACHE_TTL } from '@jhilko/shared';
import type Redis from 'ioredis';
import { REDIS_CLIENT } from '../../redis/redis.constants';

@Injectable()
export class IdempotencyService {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  requireKey(key: string | undefined) {
    if (!key) {
      throw new BadRequestException({
        code: 'PAYMENT_IDEMPOTENCY_REQUIRED',
        message: 'Idempotency key is required',
      });
    }
    if (key.length < 16 || key.length > 64) {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Idempotency key must be 16-64 chars',
      });
    }
  }

  async getCached(key: string) {
    const raw = await this.redis.get(`idempotency:${key}`);
    if (!raw) return null;
    return JSON.parse(raw) as { statusCode: number; body: unknown };
  }

  async cacheResponse(key: string, statusCode: number, body: unknown) {
    await this.redis.set(
      `idempotency:${key}`,
      JSON.stringify({ statusCode, body }),
      'EX',
      CACHE_TTL.IDEMPOTENCY,
    );
  }
}
