import { Inject, Injectable } from '@nestjs/common';
import { CACHE_TTL, estimateEtaMinutes, type GpsPing } from '@jhilko/shared';
import type Redis from 'ioredis';
import { REDIS_CLIENT } from '../redis/redis.constants';

function locationKey(orderId: string) {
  return `order:${orderId}:location`;
}

@Injectable()
export class TrackingService {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async saveLocation(orderId: string, ping: GpsPing) {
    await this.redis.set(
      locationKey(orderId),
      JSON.stringify(ping),
      'EX',
      CACHE_TTL.GPS_LAST_PING,
    );
  }

  async getLocation(orderId: string): Promise<GpsPing | null> {
    const raw = await this.redis.get(locationKey(orderId));
    if (!raw) return null;
    return JSON.parse(raw) as GpsPing;
  }

  async isRateLimited(partnerId: string, limitPerSec = 2): Promise<boolean> {
    const key = `gps:rate:${partnerId}:${Math.floor(Date.now() / 1000)}`;
    const count = await this.redis.incr(key);
    if (count === 1) await this.redis.expire(key, 1);
    return count > limitPerSec;
  }

  computeEta(
    partnerLat: number,
    partnerLng: number,
    recipientLat: number | null | undefined,
    recipientLng: number | null | undefined,
  ): number | null {
    if (recipientLat == null || recipientLng == null) return null;
    return estimateEtaMinutes(
      partnerLat,
      partnerLng,
      recipientLat,
      recipientLng,
    );
  }
}
