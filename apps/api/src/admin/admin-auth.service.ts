import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { AdminLoginInput } from '@jhilko/shared';
import * as argon2 from 'argon2';
import { authenticator } from 'otplib';
import { PrismaService } from '../prisma/prisma.service';
import type { AdminJwtPayload } from '../partners/partner-auth.types';

@Injectable()
export class AdminAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(input: AdminLoginInput) {
    const admin = await this.prisma.adminUser.findUnique({
      where: { email: input.email },
    });

    if (!admin?.isActive) {
      throw new UnauthorizedException({
        code: 'AUTH_UNAUTHORIZED',
        message: 'Invalid credentials',
      });
    }

    const valid = await argon2.verify(admin.passwordHash, input.password);
    if (!valid) {
      throw new UnauthorizedException({
        code: 'AUTH_UNAUTHORIZED',
        message: 'Invalid credentials',
      });
    }

    if (admin.totpSecret) {
      if (!input.totpCode) {
        throw new UnauthorizedException({
          code: 'VALIDATION_ERROR',
          message: 'TOTP code required',
          field: 'totpCode',
        });
      }
      const ok = authenticator.verify({
        token: input.totpCode,
        secret: admin.totpSecret,
      });
      if (!ok) {
        throw new UnauthorizedException({
          code: 'AUTH_INVALID_OTP',
          message: 'Invalid TOTP code',
        });
      }
    }

    await this.prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    const accessToken = this.jwt.sign(
      { sub: admin.id, type: 'admin_access' } satisfies AdminJwtPayload,
      { expiresIn: '4h' },
    );

    return {
      data: {
        accessToken,
        admin: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role: admin.role,
        },
      },
    };
  }
}
