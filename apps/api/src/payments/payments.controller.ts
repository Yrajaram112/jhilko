import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { initiatePaymentSchema } from '@jhilko/shared';
import { ZodValidationPipe } from 'nestjs-zod';
import { IdempotencyService } from '../common/idempotency/idempotency.service';
import { PaymentsService } from './payments.service';

@Controller()
export class PaymentsController {
  constructor(
    private readonly payments: PaymentsService,
    private readonly idempotency: IdempotencyService,
  ) {}

  @Post('orders/:id/payments/initiate')
  @HttpCode(HttpStatus.OK)
  async initiate(
    @Param('id') orderId: string,
    @Body(new ZodValidationPipe(initiatePaymentSchema))
    body: { paymentMethod: 'esewa' | 'khalti' },
    @Headers('x-idempotency-key') idempotencyKey: string | undefined,
  ) {
    this.idempotency.requireKey(idempotencyKey);

    const cached = await this.idempotency.getCached(idempotencyKey!);
    if (cached) {
      return cached.body;
    }

    const result = await this.payments.initiate(orderId, body.paymentMethod);
    await this.idempotency.cacheResponse(idempotencyKey!, 200, result);
    return result;
  }

  @Post('webhooks/esewa')
  @SkipThrottle()
  @HttpCode(HttpStatus.OK)
  async esewaWebhook(@Body() body: { data?: string }) {
    let decoded: Record<string, string>;
    try {
      decoded = JSON.parse(
        Buffer.from(body.data ?? '', 'base64').toString('utf-8'),
      ) as Record<string, string>;
    } catch {
      throw new BadRequestException({
        code: 'PAYMENT_WEBHOOK_INVALID',
        message: 'Cannot parse eSewa callback',
      });
    }

    try {
      return await this.payments.handleEsewaWebhook(decoded);
    } catch (err) {
      if (err instanceof ForbiddenException) throw err;
      if (
        err instanceof BadRequestException &&
        (err.getResponse() as { code?: string }).code ===
          'PAYMENT_WEBHOOK_INVALID'
      ) {
        throw err;
      }
      throw err;
    }
  }

  @Get('payments/khalti/return')
  @SkipThrottle()
  async khaltiReturn(
    @Query('pidx') pidx: string,
    @Query('purchase_order_id') orderId: string,
  ) {
    if (!pidx || !orderId) {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Missing pidx or order id',
      });
    }

    return this.payments.handleKhaltiReturn(pidx, orderId);
  }
}
