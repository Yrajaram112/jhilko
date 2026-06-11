import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CACHE_TTL } from '@jhilko/shared';
import type Redis from 'ioredis';
import { PrismaService } from '../prisma/prisma.service';
import { REDIS_CLIENT } from '../redis/redis.constants';

const SETTING_KEY = 'exchange_rates';

@Injectable()
export class ExchangeRateService {
  private readonly logger = new Logger(ExchangeRateService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {
    void this.refreshRates();
  }

  @Cron(CronExpression.EVERY_DAY_AT_6AM, { timeZone: 'Asia/Kathmandu' })
  async refreshRates() {
    try {
      const res = await fetch('https://api.exchangerate-api.com/v4/latest/NPR');
      const data = (await res.json()) as { rates: Record<string, number> };
      const supported = ['USD', 'GBP', 'AUD', 'EUR', 'INR', 'AED'];
      const rates: Record<string, number> = { NPR: 1 };

      for (const currency of supported) {
        if (data.rates[currency]) {
          rates[currency] = Math.round((1 / data.rates[currency]) * 100) / 100;
        }
      }

      const payload = JSON.stringify({ ...rates, updatedAt: Date.now() });
      await this.redis.set(
        'exchange:rates',
        payload,
        'EX',
        CACHE_TTL.EXCHANGE_RATES,
      );
      await this.prisma.setting.upsert({
        where: { key: SETTING_KEY },
        create: { key: SETTING_KEY, value: payload },
        update: { value: payload },
      });
      this.logger.log('Exchange rates refreshed');
    } catch (err) {
      this.logger.error('Exchange rate refresh failed', err);
    }
  }

  async getRates(): Promise<Record<string, number>> {
    const cached = await this.redis.get('exchange:rates');
    if (cached) return JSON.parse(cached) as Record<string, number>;

    const setting = await this.prisma.setting.findUnique({
      where: { key: SETTING_KEY },
    });
    return setting
      ? (JSON.parse(setting.value) as Record<string, number>)
      : { NPR: 1 };
  }
}
