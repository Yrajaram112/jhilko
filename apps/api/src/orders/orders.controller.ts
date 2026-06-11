import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { createOrderSchema } from '@jhilko/shared';
import type { Request } from 'express';
import { ZodValidationPipe } from 'nestjs-zod';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';
import { PaymentsService } from '../payments/payments.service';
import { SurpriseQueueService } from '../queues/surprise-queue.service';
import { OrdersService } from './orders.service';

type AuthUser = { userId: string };

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly orders: OrdersService,
    private readonly payments: PaymentsService,
    private readonly surpriseQueue: SurpriseQueueService,
  ) {}

  @Post()
  @Throttle({ default: { ttl: 900_000, limit: 20 } })
  @UseGuards(OptionalJwtAuthGuard)
  async create(
    @Body(new ZodValidationPipe(createOrderSchema))
    body: Parameters<OrdersService['create']>[0],
    @Req() req: Request & { user?: AuthUser | null },
  ) {
    const result = await this.orders.create(body, req.user?.userId ?? null);

    if (body.isSurprise) {
      await this.surpriseQueue.scheduleFallback(result.data.id);
    }

    if (body.paymentMethod === 'cod') {
      await this.payments.confirmCod(result.data.id);
      return this.orders.findOne(result.data.id, {
        userId: req.user?.userId,
        guestPhone: body.senderPhone,
      });
    }

    return result;
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  list(
    @Req() req: Request & { user: AuthUser },
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.orders.listForUser(
      req.user.userId,
      page ? Number(page) : 1,
      limit ? Number(limit) : 20,
    );
  }

  @Get(':id/tracking')
  @UseGuards(OptionalJwtAuthGuard)
  getTracking(
    @Param('id') id: string,
    @Query('phone') phone?: string,
    @Query('surpriseToken') surpriseToken?: string,
    @Req() req?: Request & { user?: AuthUser | null },
  ) {
    return this.orders.getTracking(id, {
      userId: req?.user?.userId,
      guestPhone: phone,
      surpriseToken,
    });
  }

  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard)
  getOne(
    @Param('id') id: string,
    @Query('phone') phone?: string,
    @Query('surpriseToken') surpriseToken?: string,
    @Req() req?: Request & { user?: AuthUser | null },
  ) {
    return this.orders.findOne(id, {
      userId: req?.user?.userId,
      guestPhone: phone,
      surpriseToken,
    });
  }
}
