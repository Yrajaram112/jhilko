import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { applyPromoSchema } from '@jhilko/shared';
import { ZodValidationPipe } from 'nestjs-zod';
import { ExchangeRateService } from '../settings/exchange-rate.service';
import { PromoService } from './promo.service';

@Controller('promos')
export class PromoController {
  constructor(
    private readonly promos: PromoService,
    private readonly exchangeRates: ExchangeRateService,
  ) {}

  @Post('validate')
  @HttpCode(HttpStatus.OK)
  validate(
    @Body(new ZodValidationPipe(applyPromoSchema))
    body: {
      code: string;
      citySlug: string;
      subtotal: number;
      deliveryFee: number;
    },
  ) {
    return this.promos.preview(
      body.code,
      body.citySlug,
      body.subtotal,
      body.deliveryFee,
    );
  }

  @Get('rates')
  async getRates() {
    const rates = await this.exchangeRates.getRates();
    return { data: rates };
  }
}
