import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  CACHE_TTL,
  type GuestAuthInput,
  type VerifyOtpInput,
} from '@jhilko/shared';
import { randomInt } from 'crypto';
import type Redis from 'ioredis';
import { PrismaService } from '../prisma/prisma.service';
import { REDIS_CLIENT } from '../redis/redis.constants';
import { PushService } from '../notifications/push.service';
import { SmsService } from '../notifications/sms.service';
import type { JwtPayload, OtpRecord } from './auth.types';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly sms: SmsService,
    private readonly push: PushService,
    private readonly config: ConfigService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  async sendOtp(phone: string) {
    const code = String(randomInt(100000, 999999));
    const record: OtpRecord = { code, attempts: 0 };
    await this.redis.set(
      `otp:${phone}`,
      JSON.stringify(record),
      'EX',
      CACHE_TTL.OTP,
    );
    await this.sms.sendOtp(phone, code);
    return { data: { message: 'OTP sent', expiresIn: CACHE_TTL.OTP } };
  }

  async verifyOtp(input: VerifyOtpInput) {
    const key = `otp:${input.phone}`;
    const raw = await this.redis.get(key);
    if (!raw) {
      throw new UnauthorizedException({
        code: 'AUTH_INVALID_OTP',
        message: 'Invalid or expired OTP',
      });
    }

    const record = JSON.parse(raw) as OtpRecord;
    if (record.attempts >= 3) {
      throw new UnauthorizedException({
        code: 'AUTH_TOO_MANY_ATTEMPTS',
        message: 'Too many OTP attempts. Try again in 1 hour',
      });
    }

    if (record.code !== input.code) {
      record.attempts += 1;
      await this.redis.set(key, JSON.stringify(record), 'EX', CACHE_TTL.OTP);
      throw new UnauthorizedException({
        code: 'AUTH_INVALID_OTP',
        message: 'Invalid or expired OTP',
      });
    }

    await this.redis.del(key);

    let user = await this.prisma.user.findUnique({
      where: { phone: input.phone },
    });
    if (!user) {
      user = await this.prisma.user.create({
        data: { phone: input.phone, isGuest: false },
      });
    } else if (user.isGuest) {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: { isGuest: false },
      });
    }

    return this.issueTokens(user.id);
  }

  async createGuest(input: GuestAuthInput) {
    if (input.phone) {
      const existing = await this.prisma.user.findUnique({
        where: { phone: input.phone },
      });
      if (existing) return this.issueTokens(existing.id);
      const user = await this.prisma.user.create({
        data: { phone: input.phone, name: input.name, isGuest: true },
      });
      return this.issueTokens(user.id);
    }

    if (input.email) {
      const existing = await this.prisma.user.findUnique({
        where: { email: input.email },
      });
      if (existing) return this.issueTokens(existing.id);
      const user = await this.prisma.user.create({
        data: { email: input.email, name: input.name, isGuest: true },
      });
      return this.issueTokens(user.id);
    }

    throw new BadRequestException({
      code: 'VALIDATION_ERROR',
      message: 'Phone or email is required',
    });
  }

  async refresh(refreshToken: string | undefined) {
    if (!refreshToken) {
      throw new UnauthorizedException({ code: 'AUTH_TOKEN_EXPIRED' });
    }

    let payload: JwtPayload;
    try {
      payload = this.jwt.verify<JwtPayload>(refreshToken, {
        secret: this.config.getOrThrow<string>('JWT_SECRET'),
      });
    } catch {
      throw new UnauthorizedException({ code: 'AUTH_TOKEN_EXPIRED' });
    }

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException({ code: 'AUTH_UNAUTHORIZED' });
    }

    const stored = await this.redis.get(`refresh:${payload.sub}`);
    if (!stored || stored !== refreshToken) {
      throw new UnauthorizedException({ code: 'AUTH_TOKEN_EXPIRED' });
    }

    return this.issueTokens(payload.sub, refreshToken);
  }

  async logout(refreshToken: string | undefined, userId?: string) {
    if (refreshToken) {
      try {
        const payload = this.jwt.verify<JwtPayload>(refreshToken, {
          secret: this.config.getOrThrow<string>('JWT_SECRET'),
        });
        await this.redis.del(`refresh:${payload.sub}`);
      } catch {
        // ignore invalid token on logout
      }
    } else if (userId) {
      await this.redis.del(`refresh:${userId}`);
    }
    return { data: { message: 'Logged out' } };
  }

  private async issueTokens(userId: string, existingRefresh?: string) {
    const accessToken = this.jwt.sign(
      { sub: userId, type: 'access' } satisfies JwtPayload,
      { expiresIn: '15m' },
    );

    const refreshToken =
      existingRefresh ??
      this.jwt.sign({ sub: userId, type: 'refresh' } satisfies JwtPayload, {
        expiresIn: '30d',
      });

    await this.redis.set(
      `refresh:${userId}`,
      refreshToken,
      'EX',
      CACHE_TTL.SESSION,
    );

    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });

    return {
      data: {
        accessToken,
        user: {
          id: user.id,
          phone: user.phone,
          email: user.email,
          name: user.name,
          isGuest: user.isGuest,
        },
      },
      refreshToken,
    };
  }

  async registerFcmToken(userId: string, token: string) {
    await this.push.registerToken(userId, token);
    return { data: { registered: true } };
  }
}
