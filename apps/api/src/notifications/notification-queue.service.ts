import { Inject, Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { NOTIFICATION_EVENTS, type NotificationEvent } from '@jhilko/shared';
import { Queue, Worker, type Job } from 'bullmq';
import type Redis from 'ioredis';
import { REDIS_CLIENT } from '../redis/redis.constants';
import {
  NotificationDispatchService,
  type NotificationJob,
} from './notification-dispatch.service';

const QUEUE_NAME = 'notifications';

@Injectable()
export class NotificationQueueService implements OnModuleDestroy {
  private readonly logger = new Logger(NotificationQueueService.name);
  private queue: Queue<NotificationJob> | null = null;
  private worker: Worker<NotificationJob> | null = null;

  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    private readonly dispatch: NotificationDispatchService,
  ) {
    const connection = this.redisOptions();
    this.queue = new Queue(QUEUE_NAME, { connection });
    this.worker = new Worker(
      QUEUE_NAME,
      async (job: Job<NotificationJob>) => this.dispatch.dispatch(job.data),
      { connection },
    );
    this.worker.on('failed', (job, err) => {
      this.logger.error(`Notification job failed: ${job?.id}`, err);
    });
  }

  async enqueue(event: NotificationEvent, orderId: string) {
    if (!this.queue) return;
    await this.queue.add(
      event,
      { event, orderId },
      { jobId: `${event}-${orderId}-${Date.now()}`, removeOnComplete: 100 },
    );
  }

  async orderPlaced(orderId: string) {
    await this.enqueue(NOTIFICATION_EVENTS.ORDER_PLACED, orderId);
  }

  async paymentConfirmed(orderId: string) {
    await this.enqueue(NOTIFICATION_EVENTS.PAYMENT_CONFIRMED, orderId);
  }

  async partnerAccepted(orderId: string) {
    await this.enqueue(NOTIFICATION_EVENTS.PARTNER_ACCEPTED, orderId);
  }

  async outForDelivery(orderId: string) {
    await this.enqueue(NOTIFICATION_EVENTS.OUT_FOR_DELIVERY, orderId);
  }

  async delivered(orderId: string) {
    await this.enqueue(NOTIFICATION_EVENTS.DELIVERED, orderId);
  }

  async partnerNotified(orderId: string) {
    await this.enqueue(NOTIFICATION_EVENTS.PARTNER_NOTIFIED, orderId);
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
