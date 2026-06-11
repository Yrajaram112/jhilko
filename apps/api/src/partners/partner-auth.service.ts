import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  CACHE_TTL,
  type PartnerLoginInput,
  type PartnerRegisterInput,
  type VerifyOtpInput,
} from '@jhilko/shared';
import * as argon2 from 'argon2';
import type Redis from 'ioredis';
import { Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { REDIS_CLIENT } from '../redis/redis.constants';
import { SmsService } from '../notifications/sms.service';
import type { PartnerJwtPayload } from './partner-auth.types';
import type { OtpRecord } from '../auth/auth.types';

@Injectable()
export class PartnerAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly sms: SmsService,
    private readonly config: ConfigService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  async sendOtp(phone: string) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    await this.redis.set(
      `partner-otp:${phone}`,
      JSON.stringify({ code, attempts: 0 } satisfies OtpRecord),
      'EX',
      CACHE_TTL.OTP,
    );
    await this.sms.sendOtp(phone, code);
    return { data: { message: 'OTP sent', expiresIn: CACHE_TTL.OTP } };
  }

  async verifyPhoneForRegister(input: VerifyOtpInput) {
    const key = `partner-otp:${input.phone}`;
    const raw = await this.redis.get(key);
    if (!raw) {
      throw new UnauthorizedException({
        code: 'AUTH_INVALID_OTP',
        message: 'Invalid or expired OTP',
      });
    }
    const record = JSON.parse(raw) as OtpRecord;
    if (record.code !== input.code) {
      throw new UnauthorizedException({
        code: 'AUTH_INVALID_OTP',
        message: 'Invalid or expired OTP',
      });
    }
    await this.redis.del(key);
    await this.redis.set(
      `partner-phone-verified:${input.phone}`,
      '1',
      'EX',
      3600,
    );
    return { data: { verified: true } };
  }

  async register(input: PartnerRegisterInput) {
    const verified = await this.redis.get(
      `partner-phone-verified:${input.phone}`,
    );
    if (!verified) {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Phone not verified. Complete OTP first.',
      });
    }

    const city = await this.prisma.city.findUnique({
      where: { slug: input.citySlug },
    });
    if (!city?.isActive) {
      throw new BadRequestException({
        code: 'ORDER_CITY_NOT_COVERED',
        message: 'City not available for partners',
      });
    }

    const existingPhone = await this.prisma.partner.findUnique({
      where: { phone: input.phone },
    });
    if (existingPhone) {
      throw new ConflictException({
        code: 'PARTNER_DUPLICATE',
        message: 'Phone already registered',
      });
    }

    const existingEmail = await this.prisma.partner.findFirst({
      where: { email: input.email },
    });
    if (existingEmail) {
      throw new ConflictException({
        code: 'PARTNER_DUPLICATE',
        message: 'Email already registered',
      });
    }

    const passwordHash = await argon2.hash(input.password);

    const partner = await this.prisma.partner.create({
      data: {
        name: input.name,
        phone: input.phone,
        email: input.email,
        passwordHash,
        cityId: city.id,
        phoneVerifiedAt: new Date(),
        kycStatus: 'PENDING',
      },
    });

    await this.redis.del(`partner-phone-verified:${input.phone}`);
    return this.issueTokens(partner.id);
  }

  async login(input: PartnerLoginInput) {
    const partner = await this.prisma.partner.findFirst({
      where: { email: input.email },
    });

    if (!partner?.passwordHash) {
      throw new UnauthorizedException({
        code: 'AUTH_UNAUTHORIZED',
        message: 'Invalid credentials',
      });
    }

    const valid = await argon2.verify(partner.passwordHash, input.password);
    if (!valid) {
      throw new UnauthorizedException({
        code: 'AUTH_UNAUTHORIZED',
        message: 'Invalid credentials',
      });
    }

    if (partner.kycStatus === 'SUSPENDED') {
      throw new UnauthorizedException({
        code: 'AUTH_PARTNER_SUSPENDED',
        message: 'Your partner account has been suspended',
      });
    }

    return this.issueTokens(partner.id);
  }

  private async issueTokens(partnerId: string) {
    const accessToken = this.jwt.sign(
      { sub: partnerId, type: 'partner_access' } satisfies PartnerJwtPayload,
      { expiresIn: '8h' },
    );

    const partner = await this.prisma.partner.findUniqueOrThrow({
      where: { id: partnerId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        kycStatus: true,
        isActive: true,
        isOnline: true,
        city: { select: { name: true, slug: true } },
      },
    });

    return {
      data: { accessToken, partner },
    };
  }
}
