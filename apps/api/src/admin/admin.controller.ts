import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  adminBroadcastSchema,
  adminLoginSchema,
  adminManualStatusSchema,
  adminSettingSchema,
  adminSuspendPartnerSchema,
  assignPartnerSchema,
  createPromoSchema,
  kycReviewSchema,
  refundInitiateSchema,
} from '@jhilko/shared';
import type { Request } from 'express';
import { ZodValidationPipe } from 'nestjs-zod';
import { PromoService } from '../promos/promo.service';
import { ExchangeRateService } from '../settings/exchange-rate.service';
import { AdminAnalyticsService } from './admin-analytics.service';
import { AdminAuthService } from './admin-auth.service';
import { AdminService } from './admin.service';
import { AdminJwtGuard } from './guards/admin-jwt.guard';

type AdminReq = Request & { user: { adminId: string } };

@Controller('admin')
export class AdminController {
  constructor(
    private readonly auth: AdminAuthService,
    private readonly admin: AdminService,
    private readonly analytics: AdminAnalyticsService,
    private readonly promos: PromoService,
    private readonly exchangeRates: ExchangeRateService,
  ) {}

  @Post('auth/login')
  @Throttle({ default: { ttl: 3_600_000, limit: 10 } })
  @HttpCode(HttpStatus.OK)
  login(
    @Body(new ZodValidationPipe(adminLoginSchema))
    body: Parameters<AdminAuthService['login']>[0],
  ) {
    return this.auth.login(body);
  }

  @Get('dashboard')
  @UseGuards(AdminJwtGuard)
  dashboard() {
    return this.analytics.dashboard();
  }

  @Get('finance')
  @UseGuards(AdminJwtGuard)
  finance() {
    return this.analytics.financeSummary();
  }

  @Get('audit-logs')
  @UseGuards(AdminJwtGuard)
  auditLogs(@Query('page') page?: string) {
    return this.admin.auditLogs(page ? Number(page) : 1);
  }

  @Get('kyc/queue')
  @UseGuards(AdminJwtGuard)
  kycQueue() {
    return this.admin.kycQueue();
  }

  @Post('kyc/:partnerId/approve')
  @UseGuards(AdminJwtGuard)
  approveKyc(
    @Param('partnerId') partnerId: string,
    @Body(new ZodValidationPipe(kycReviewSchema)) body: { note?: string },
    @Req() req: AdminReq,
  ) {
    return this.admin.approveKyc(
      req.user.adminId,
      partnerId,
      body.note,
      req.ip,
    );
  }

  @Post('kyc/:partnerId/reject')
  @UseGuards(AdminJwtGuard)
  rejectKyc(
    @Param('partnerId') partnerId: string,
    @Body(new ZodValidationPipe(kycReviewSchema)) body: { note?: string },
    @Req() req: AdminReq,
  ) {
    return this.admin.rejectKyc(req.user.adminId, partnerId, body.note, req.ip);
  }

  @Get('kyc/:partnerId/documents/:docType')
  @UseGuards(AdminJwtGuard)
  viewDoc(
    @Param('partnerId') partnerId: string,
    @Param('docType') docType: string,
    @Req() req: AdminReq,
  ) {
    return this.admin.viewKycDoc(req.user.adminId, partnerId, docType, req.ip);
  }

  @Get('orders')
  @UseGuards(AdminJwtGuard)
  orders(
    @Query('status') status?: string,
    @Query('cityId') cityId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.admin.listOrders(
      status,
      page ? Number(page) : 1,
      limit ? Number(limit) : 20,
      cityId,
    );
  }

  @Post('orders/:id/assign')
  @UseGuards(AdminJwtGuard)
  assign(
    @Param('id') orderId: string,
    @Body(new ZodValidationPipe(assignPartnerSchema))
    body: { partnerId: string },
    @Req() req: AdminReq,
  ) {
    return this.admin.assignPartner(req.user.adminId, orderId, body.partnerId);
  }

  @Post('orders/:id/refund')
  @UseGuards(AdminJwtGuard)
  refund(
    @Param('id') orderId: string,
    @Body(new ZodValidationPipe(refundInitiateSchema)) body: { note?: string },
    @Req() req: AdminReq,
  ) {
    return this.admin.initiateRefund(req.user.adminId, orderId, body.note);
  }

  @Post('orders/:id/status')
  @UseGuards(AdminJwtGuard)
  manualStatus(
    @Param('id') orderId: string,
    @Body(new ZodValidationPipe(adminManualStatusSchema))
    body: { status: string; note: string },
    @Req() req: AdminReq,
  ) {
    return this.admin.manualStatus(
      req.user.adminId,
      orderId,
      body.status,
      body.note,
    );
  }

  @Get('partners')
  @UseGuards(AdminJwtGuard)
  partners() {
    return this.admin.listPartners();
  }

  @Post('partners/:id/suspend')
  @UseGuards(AdminJwtGuard)
  suspend(
    @Param('id') partnerId: string,
    @Body(new ZodValidationPipe(adminSuspendPartnerSchema))
    body: { suspended: boolean; note?: string },
    @Req() req: AdminReq,
  ) {
    return this.admin.suspendPartner(
      req.user.adminId,
      partnerId,
      body.suspended,
      body.note,
    );
  }

  @Get('promos')
  @UseGuards(AdminJwtGuard)
  listPromos() {
    return this.promos.list();
  }

  @Post('promos')
  @UseGuards(AdminJwtGuard)
  createPromo(
    @Body(new ZodValidationPipe(createPromoSchema))
    body: Parameters<PromoService['create']>[0],
  ) {
    return this.promos.create(body);
  }

  @Patch('promos/:id/deactivate')
  @UseGuards(AdminJwtGuard)
  deactivatePromo(@Param('id') id: string) {
    return this.promos.deactivate(id);
  }

  @Get('settings/exchange-rates')
  @UseGuards(AdminJwtGuard)
  getRates() {
    return this.exchangeRates.getRates().then((rates) => ({ data: rates }));
  }

  @Post('settings')
  @UseGuards(AdminJwtGuard)
  saveSetting(
    @Body(new ZodValidationPipe(adminSettingSchema))
    body: {
      key: string;
      value: string;
    },
  ) {
    return this.admin.saveSetting(body.key, body.value);
  }

  @Post('notifications/broadcast')
  @UseGuards(AdminJwtGuard)
  broadcast(
    @Body(new ZodValidationPipe(adminBroadcastSchema))
    body: {
      segment: string;
      channel: string;
      title: string;
      body: string;
    },
  ) {
    return {
      data: { queued: true, segment: body.segment, channel: body.channel },
    };
  }

  @Get('health/sentry-test')
  @UseGuards(AdminJwtGuard)
  sentryTest() {
    throw new Error('Sentry test error from admin');
  }
}
