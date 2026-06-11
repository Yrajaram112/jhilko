import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  partnerDeliverSchema,
  partnerKycSubmitSchema,
  partnerLoginSchema,
  partnerOrderStatusSchema,
  partnerRegisterSchema,
  sendOtpSchema,
  verifyOtpSchema,
} from '@jhilko/shared';
import type { Request } from 'express';
import { ZodValidationPipe } from 'nestjs-zod';
import { PrismaService } from '../prisma/prisma.service';
import { KycService } from './kyc/kyc.service';
import { PartnerAuthService } from './partner-auth.service';
import { PartnerOrdersService } from './partner-orders.service';
import { PartnerJwtGuard } from './guards/partner-jwt.guard';
import { KycApprovedGuard } from './guards/kyc-approved.guard';

type PartnerReq = Request & { user: { partnerId: string } };

@Controller('partners')
export class PartnersController {
  constructor(
    private readonly auth: PartnerAuthService,
    private readonly kyc: KycService,
    private readonly orders: PartnerOrdersService,
    private readonly prisma: PrismaService,
  ) {}

  @Post('auth/send-otp')
  @Throttle({ default: { ttl: 3_600_000, limit: 3 } })
  @HttpCode(HttpStatus.OK)
  sendOtp(@Body(new ZodValidationPipe(sendOtpSchema)) body: { phone: string }) {
    return this.auth.sendOtp(body.phone);
  }

  @Post('auth/verify-phone')
  @HttpCode(HttpStatus.OK)
  verifyPhone(
    @Body(new ZodValidationPipe(verifyOtpSchema))
    body: {
      phone: string;
      code: string;
    },
  ) {
    return this.auth.verifyPhoneForRegister(body);
  }

  @Post('auth/register')
  @HttpCode(HttpStatus.OK)
  register(
    @Body(new ZodValidationPipe(partnerRegisterSchema))
    body: Parameters<PartnerAuthService['register']>[0],
  ) {
    return this.auth.register(body);
  }

  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  login(
    @Body(new ZodValidationPipe(partnerLoginSchema))
    body: Parameters<PartnerAuthService['login']>[0],
  ) {
    return this.auth.login(body);
  }

  @Post('kyc/submit')
  @UseGuards(PartnerJwtGuard)
  @HttpCode(HttpStatus.OK)
  submitKyc(
    @Body(new ZodValidationPipe(partnerKycSubmitSchema))
    body: Parameters<KycService['submit']>[1],
    @Req() req: PartnerReq,
  ) {
    const ip = req.ip ?? req.socket.remoteAddress;
    return this.kyc.submit(req.user.partnerId, body, ip);
  }

  @Get('me')
  @UseGuards(PartnerJwtGuard)
  async me(@Req() req: PartnerReq) {
    const partner = await this.prisma.partner.findUniqueOrThrow({
      where: { id: req.user.partnerId },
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
    return { data: partner };
  }

  @Get('orders')
  @UseGuards(PartnerJwtGuard, KycApprovedGuard)
  feed(@Req() req: PartnerReq) {
    return this.orders.feed(req.user.partnerId);
  }

  @Post('orders/:id/accept')
  @UseGuards(PartnerJwtGuard, KycApprovedGuard)
  accept(@Req() req: PartnerReq, @Param('id') orderId: string) {
    return this.orders.accept(req.user.partnerId, orderId);
  }

  @Post('orders/:id/decline')
  @UseGuards(PartnerJwtGuard, KycApprovedGuard)
  decline(@Req() req: PartnerReq, @Param('id') orderId: string) {
    return this.orders.decline(req.user.partnerId, orderId);
  }

  @Patch('orders/:id/status')
  @UseGuards(PartnerJwtGuard, KycApprovedGuard)
  updateStatus(
    @Req() req: PartnerReq,
    @Param('id') orderId: string,
    @Body(new ZodValidationPipe(partnerOrderStatusSchema))
    body: { status: 'ITEMS_SOURCED' | 'OUT_FOR_DELIVERY' },
  ) {
    return this.orders.updateStatus(req.user.partnerId, orderId, body.status);
  }

  @Post('orders/:id/deliver')
  @UseGuards(PartnerJwtGuard, KycApprovedGuard)
  deliver(
    @Req() req: PartnerReq,
    @Param('id') orderId: string,
    @Body(new ZodValidationPipe(partnerDeliverSchema))
    body: { deliveryOtp: string; deliveryProofPublicId: string },
  ) {
    return this.orders.deliver(
      req.user.partnerId,
      orderId,
      body.deliveryOtp,
      body.deliveryProofPublicId,
    );
  }

  @Patch('online')
  @UseGuards(PartnerJwtGuard, KycApprovedGuard)
  setOnline(@Req() req: PartnerReq, @Body() body: { isOnline: boolean }) {
    return this.orders.setOnline(req.user.partnerId, !!body.isOnline);
  }

  @Get('earnings')
  @UseGuards(PartnerJwtGuard, KycApprovedGuard)
  earnings(@Req() req: PartnerReq) {
    return this.orders.earnings(req.user.partnerId);
  }
}
