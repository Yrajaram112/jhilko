import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type Redis from 'ioredis';
import { REDIS_CLIENT } from '../redis/redis.constants';

interface PushPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

@Injectable()
export class PushService {
  private readonly logger = new Logger(PushService.name);

  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    private readonly config: ConfigService,
  ) {}

  async registerToken(userId: string, token: string) {
    await this.redis.set(`fcm:user:${userId}`, token, 'EX', 60 * 60 * 24 * 90);
  }

  async sendToUser(userId: string | null | undefined, payload: PushPayload) {
    if (!userId) return;

    const token = await this.redis.get(`fcm:user:${userId}`);
    if (!token) {
      this.logger.debug(`No FCM token for user ${userId}`);
      return;
    }

    const serverKey = this.config.get<string>('FIREBASE_SERVER_KEY');
    if (!serverKey) {
      this.logger.log(
        `[DEV PUSH] user=${userId} → ${payload.title}: ${payload.body}`,
      );
      return;
    }

    await fetch('https://fcm.googleapis.com/fcm/send', {
      method: 'POST',
      headers: {
        Authorization: `key=${serverKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: token,
        notification: { title: payload.title, body: payload.body },
        data: payload.data,
      }),
    });
  }
}
