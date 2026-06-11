import { Inject, Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Queue, Worker, type Job } from 'bullmq';
import type Redis from 'ioredis';
import { PrismaService } from '../prisma/prisma.service';
import { REDIS_CLIENT } from '../redis/redis.constants';

const QUEUE_NAME = 'escrow-release';
const DEFAULT_DELAY_MS = 2 * 60 * 60 * 1000;

@Injectable()
export class EscrowQueueService implements OnModuleDestroy {
  private readonly logger = new Logger(EscrowQueueService.name);
  private queue: Queue | null = null;
  private worker: Worker | null = null;
  private readonly delayMs: number;

  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    private readonly prisma: PrismaService,
  ) {
    this.delayMs = Number(
      process.env.ESCROW_RELEASE_DELAY_MS ?? DEFAULT_DELAY_MS,
    );
    const connection = this.redisOptions();
    this.queue = new Queue(QUEUE_NAME, { connection });
    this.worker = new Worker(
      QUEUE_NAME,
      async (job: Job<{ orderId: string }>) => this.release(job),
      { connection },
    );
  }

  async scheduleRelease(orderId: string) {
    if (!this.queue) return;
    const releaseAt = new Date(Date.now() + this.delayMs);
    await this.prisma.order.update({
      where: { id: orderId },
      data: { escrowReleaseAt: releaseAt },
    });
    await this.queue.add(
      'release',
      { orderId },
      { jobId: `escrow-${orderId}`, delay: this.delayMs },
    );
  }

  private async release(job: Job<{ orderId: string }>) {
    const order = await this.prisma.order.findUnique({
      where: { id: job.data.orderId },
      include: { partner: true },
    });

    if (!order?.partnerId || !order.partnerPayout) return;
    if (order.hasDispute || order.partnerPaidAt) {
      this.logger.log(
        `Escrow skipped for ${order.orderNumber} (dispute or already paid)`,
      );
      return;
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.payout.create({
        data: {
          partnerId: order.partnerId!,
          orderIds: [order.id],
          amount: order.partnerPayout!,
          method: 'bank_transfer',
          status: 'CONFIRMED',
          paidAt: new Date(),
          reference: `ESCROW-${order.orderNumber}`,
        },
      });

      await tx.order.update({
        where: { id: order.id },
        data: { partnerPaidAt: new Date() },
      });

      await tx.partner.update({
        where: { id: order.partnerId! },
        data: { totalDeliveries: { increment: 1 } },
      });
    });

    this.logger.log(
      `Escrow released NPR ${order.partnerPayout} for ${order.orderNumber}`,
    );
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
