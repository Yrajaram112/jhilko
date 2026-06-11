import {
  Body,
  Controller,
  Post,
  Req,
  Res,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { SkipThrottle, Throttle } from '@nestjs/throttler';
import {
  guestAuthSchema,
  sendOtpSchema,
  verifyOtpSchema,
} from '@jhilko/shared';
import type { Request, Response } from 'express';
import { ZodValidationPipe } from 'nestjs-zod';
import { z } from 'zod';
import { JwtAuthGuard } from './jwt-auth.guard';
import { AuthService } from './auth.service';

const REFRESH_COOKIE = 'refresh_token';
const fcmTokenSchema = z.object({ token: z.string().min(20).max(512) });

type AuthUser = { userId: string };

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('send-otp')
  @Throttle({ default: { ttl: 3_600_000, limit: 3 } })
  @HttpCode(HttpStatus.OK)
  async sendOtp(
    @Body(new ZodValidationPipe(sendOtpSchema)) body: { phone: string },
  ) {
    return this.auth.sendOtp(body.phone);
  }

  @Post('verify-otp')
  @Throttle({ default: { ttl: 3_600_000, limit: 10 } })
  @HttpCode(HttpStatus.OK)
  async verifyOtp(
    @Body(new ZodValidationPipe(verifyOtpSchema))
    body: { phone: string; code: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.auth.verifyOtp(body);
    this.setRefreshCookie(res, result.refreshToken);
    const { refreshToken, ...rest } = result;
    void refreshToken;
    return rest;
  }

  @Post('guest')
  @SkipThrottle()
  @HttpCode(HttpStatus.OK)
  async guest(
    @Body(new ZodValidationPipe(guestAuthSchema))
    body: {
      phone?: string;
      email?: string;
      name?: string;
    },
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.auth.createGuest(body);
    this.setRefreshCookie(res, result.refreshToken);
    const { refreshToken, ...rest } = result;
    void refreshToken;
    return rest;
  }

  @Post('refresh')
  @SkipThrottle()
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = req.cookies?.[REFRESH_COOKIE] as string | undefined;
    const result = await this.auth.refresh(token);
    this.setRefreshCookie(res, result.refreshToken);
    const { refreshToken, ...rest } = result;
    void refreshToken;
    return rest;
  }

  @Post('fcm-token')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  registerFcm(
    @Body(new ZodValidationPipe(fcmTokenSchema)) body: { token: string },
    @Req() req: Request & { user: AuthUser },
  ) {
    return this.auth.registerFcmToken(req.user.userId, body.token);
  }

  @Post('logout')
  @SkipThrottle()
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.[REFRESH_COOKIE] as string | undefined;
    const userId = undefined;
    res.clearCookie(REFRESH_COOKIE, { path: '/' });
    return this.auth.logout(token, userId);
  }

  private setRefreshCookie(res: Response, token: string) {
    res.cookie(REFRESH_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  }
}
