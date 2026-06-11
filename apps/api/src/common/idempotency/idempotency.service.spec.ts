import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { IdempotencyService } from './idempotency.service';

describe('IdempotencyService', () => {
  const redis = {
    get: vi.fn(),
    set: vi.fn(),
  };

  const service = new IdempotencyService(redis as never);

  it('requires idempotency key', () => {
    expect(() => service.requireKey(undefined)).toThrow(BadRequestException);
  });

  it('rejects short keys', () => {
    expect(() => service.requireKey('short')).toThrow(BadRequestException);
  });

  it('returns cached response when key exists', async () => {
    const cached = {
      statusCode: 200,
      body: { success: true, data: { ok: true } },
    };
    redis.get.mockResolvedValueOnce(JSON.stringify(cached));
    const result = await service.getCached('abcdefghijklmnop');
    expect(result).toEqual(cached);
  });

  it('stores response for replay', async () => {
    await service.cacheResponse('abcdefghijklmnop', 200, { success: true });
    expect(redis.set).toHaveBeenCalledWith(
      'idempotency:abcdefghijklmnop',
      expect.stringContaining('"statusCode":200'),
      'EX',
      expect.any(Number),
    );
  });
});
