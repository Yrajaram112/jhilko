import { Inject, Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Queue, Worker, type Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { REDIS_CLIENT } from '../redis/redis.constants';
import { SmsService } from '../notifications/sms.service';
import type Redis from 'ioredis';

const QUEUE_NAME = 'surprise-fallback';
const FALLBACK_DELAY_MS = 6 * 60 * 60 * 1000;

@Injectable()
export class SurpriseQueueService implements OnModuleDestroy {
  private readonly logger = new Logger(SurpriseQueueService.name);
  private queue: Queue | null = null;
  private worker: Worker | null = null;

  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    private readonly prisma: PrismaService,
    private readonly sms: SmsService,
  ) {
    const connection = this.redisOptions();
    this.queue = new Queue(QUEUE_NAME, { connection });
    this.worker = new Worker(
      QUEUE_NAME,
      async (job: Job<{ orderId: string }>) => this.processFallback(job),
      { connection },
    );
  }

  async scheduleFallback(orderId: string) {
    if (!this.queue) return;
    await this.queue.add(
      'fallback',
      { orderId },
      { jobId: `surprise-fallback-${orderId}`, delay: FALLBACK_DELAY_MS },
    );
  }

  async cancelFallback(orderId: string) {
    if (!this.queue) return;
    const job = await this.queue.getJob(`surprise-fallback-${orderId}`);
    if (job) await job.remove();
  }

  private async processFallback(job: Job<{ orderId: string }>) {
    const order = await this.prisma.order.findUnique({
      where: { id: job.data.orderId },
    });

    if (!order?.isSurprise || order.surpriseConfirmedAt) return;

    this.logger.log(`Surprise fallback for order ${order.orderNumber}`);
    await this.sms.sendSurpriseFallback(order.senderPhone, order.orderNumber);
  }

  private redisOptions() {
    const url =
      process.env.REDIS_URL ??
      process.env.UPSTASH_REDIS_URL ??
      'redis://localhost:6379';
    const parsed = new URL(url);
    return {
      host: parsed.hostname,
      port: Number(parsed.port || 6379),
      password: parsed.password || undefined,
      maxRetriesPerRequest: null,
    };
  }

  async onModuleDestroy() {
    await this.worker?.close();
    await this.queue?.close();
  }
}
