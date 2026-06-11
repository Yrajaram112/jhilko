import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CreatePromoInput } from '@jhilko/shared';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface PromoResult {
  code: string;
  discount: number;
  promoId: string;
}

@Injectable()
export class PromoService {
  constructor(private readonly prisma: PrismaService) {}

  async validateAndCalculate(
    code: string,
    cityId: string,
    subtotal: number,
    deliveryFee: number,
    userId?: string | null,
  ): Promise<PromoResult> {
    const promo = await this.prisma.promoCode.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!promo || !promo.isActive) {
      throw new BadRequestException({
        code: 'PROMO_INVALID',
        message: 'Promo code is invalid or expired',
      });
    }

    const now = new Date();
    if (now < promo.validFrom || now > promo.validUntil) {
      throw new BadRequestException({
        code: 'PROMO_INVALID',
        message: 'Promo code is invalid or expired',
      });
    }

    if (
      promo.applicableCities.length > 0 &&
      !(await this.cityInList(cityId, promo.applicableCities))
    ) {
      throw new BadRequestException({
        code: 'PROMO_NOT_APPLICABLE',
        message: 'Promo code does not apply to this city',
      });
    }

    const orderTotal = subtotal + deliveryFee;
    if (promo.minOrderValue && orderTotal < promo.minOrderValue) {
      throw new BadRequestException({
        code: 'PROMO_NOT_APPLICABLE',
        message: `Minimum order Rs. ${promo.minOrderValue} required`,
      });
    }

    if (promo.usageLimit != null && promo.usedCount >= promo.usageLimit) {
      throw new BadRequestException({
        code: 'PROMO_LIMIT_REACHED',
        message: 'Promo code usage limit reached',
      });
    }

    if (userId && promo.perUserLimit) {
      const userUses = await this.prisma.order.count({
        where: { userId, promoCode: promo.code },
      });
      if (userUses >= promo.perUserLimit) {
        throw new BadRequestException({
          code: 'PROMO_LIMIT_REACHED',
          message: 'You have already used this promo code',
        });
      }
    }

    let discount =
      promo.discountType === 'PERCENT'
        ? Math.floor((subtotal * promo.discountValue) / 100)
        : promo.discountValue;

    if (promo.maxDiscount) {
      discount = Math.min(discount, promo.maxDiscount);
    }
    discount = Math.min(discount, orderTotal);

    return { code: promo.code, discount, promoId: promo.id };
  }

  incrementUsageInTx(tx: Prisma.TransactionClient, code: string) {
    return tx.promoCode.update({
      where: { code },
      data: { usedCount: { increment: 1 } },
    });
  }

  async list() {
    const promos = await this.prisma.promoCode.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return { data: promos };
  }

  async create(input: CreatePromoInput) {
    const promo = await this.prisma.promoCode.create({
      data: {
        ...input,
        validFrom: new Date(input.validFrom),
        validUntil: new Date(input.validUntil),
      },
    });
    return { data: promo };
  }

  async update(id: string, input: Partial<CreatePromoInput>) {
    const promo = await this.prisma.promoCode.update({
      where: { id },
      data: {
        ...input,
        validFrom: input.validFrom ? new Date(input.validFrom) : undefined,
        validUntil: input.validUntil ? new Date(input.validUntil) : undefined,
      },
    });
    return { data: promo };
  }

  async deactivate(id: string) {
    await this.prisma.promoCode.update({
      where: { id },
      data: { isActive: false },
    });
    return { data: { deactivated: true } };
  }

  async preview(
    code: string,
    citySlug: string,
    subtotal: number,
    deliveryFee: number,
  ) {
    const city = await this.prisma.city.findUnique({
      where: { slug: citySlug },
    });
    if (!city) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: 'City not found',
      });
    }
    const result = await this.validateAndCalculate(
      code,
      city.id,
      subtotal,
      deliveryFee,
    );
    return { data: result };
  }

  private async cityInList(cityId: string, slugs: string[]) {
    const city = await this.prisma.city.findUnique({ where: { id: cityId } });
    return city ? slugs.includes(city.slug) : false;
  }
}
