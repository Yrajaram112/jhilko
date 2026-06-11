import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  calculateDeliveryFee,
  DEFAULT_DELIVERY_FEE_NPR,
  type CreateOrderInput,
} from '@jhilko/shared';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationQueueService } from '../notifications/notification-queue.service';
import { PromoService } from '../promos/promo.service';
import { SmsService } from '../notifications/sms.service';
import { TrackingService } from '../tracking/tracking.service';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sms: SmsService,
    private readonly notifications: NotificationQueueService,
    private readonly promos: PromoService,
    private readonly tracking: TrackingService,
  ) {}

  async create(input: CreateOrderInput, userId?: string | null) {
    const city = await this.prisma.city.findUnique({
      where: { slug: input.citySlug },
      include: { zones: { take: 1, orderBy: { baseDeliveryFee: 'asc' } } },
    });

    if (!city?.isActive) {
      throw new BadRequestException({
        code: 'ORDER_CITY_NOT_COVERED',
        message: 'We do not deliver to this city yet',
      });
    }

    if (input.isSurprise && !input.recipientPhone) {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Recipient phone is required for surprise delivery',
      });
    }

    if (
      !input.isSurprise &&
      !input.recipientAddress &&
      !input.recipientLandmark
    ) {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Delivery address or landmark is required',
        field: 'recipientAddress',
      });
    }

    const lineItems = await this.resolveLineItems(input.items, city.id);
    const subtotal = lineItems.reduce((sum, li) => sum + li.totalPrice, 0);
    const baseFee = city.zones[0]?.baseDeliveryFee ?? DEFAULT_DELIVERY_FEE_NPR;
    const deliveryFee = calculateDeliveryFee(baseFee, lineItems.length);

    let promoDiscount = 0;
    let promoCode: string | undefined;
    if (input.promoCode) {
      const promo = await this.promos.validateAndCalculate(
        input.promoCode,
        city.id,
        subtotal,
        deliveryFee,
        userId,
      );
      promoDiscount = promo.discount;
      promoCode = promo.code;
    }

    const total = subtotal + deliveryFee - promoDiscount;

    const orderNumber = await this.generateOrderNumber();
    const surpriseToken = input.isSurprise ? randomUUID() : null;

    const order = await this.prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: userId ?? undefined,
          cityId: city.id,
          recipientName: input.recipientName,
          recipientPhone: input.recipientPhone,
          recipientAddress: input.isSurprise
            ? undefined
            : input.recipientAddress,
          recipientLat: input.isSurprise ? undefined : input.recipientLat,
          recipientLng: input.isSurprise ? undefined : input.recipientLng,
          recipientLandmark: input.isSurprise
            ? undefined
            : input.recipientLandmark,
          deliveryNote: input.deliveryNote,
          senderName: input.senderName,
          senderPhone: input.senderPhone,
          senderMessage: input.senderMessage,
          isSurprise: input.isSurprise,
          surpriseToken,
          deliveryDate: input.deliveryDate
            ? new Date(input.deliveryDate)
            : undefined,
          deliverySlot: input.deliverySlot,
          subtotal,
          deliveryFee,
          discount: promoDiscount,
          promoCode,
          promoDiscount,
          total,
          paymentMethod: input.paymentMethod,
          status: 'PLACED',
          paymentStatus: 'PENDING',
          items: {
            create: lineItems.map((li) => ({
              productId: li.productId,
              variantId: li.variantId,
              quantity: li.quantity,
              unitPrice: li.unitPrice,
              totalPrice: li.totalPrice,
              customNote: li.customNote,
            })),
          },
          statusHistory: {
            create: {
              status: 'PLACED',
              actorType: userId ? 'customer' : 'guest',
              actorId: userId ?? undefined,
              note: 'Order placed',
            },
          },
          payment: {
            create: {
              gateway: input.paymentMethod,
              amount: total,
              currency: 'NPR',
              status: 'PENDING',
            },
          },
        },
        include: {
          items: { include: { product: { select: { name: true } } } },
          city: { select: { name: true, slug: true } },
          statusHistory: { orderBy: { createdAt: 'asc' } },
          payment: true,
        },
      });

      if (promoCode) {
        await this.promos.incrementUsageInTx(tx, promoCode);
      }

      return created;
    });

    if (input.isSurprise && surpriseToken) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
      await this.sms.sendSurpriseInvite(
        input.recipientPhone,
        `${appUrl}/surprise/${surpriseToken}`,
      );
    }

    await this.notifications.orderPlaced(order.id);

    return {
      data: this.serializeOrder(order),
      meta: { needsPayment: input.paymentMethod !== 'cod' },
    };
  }

  async findOne(
    id: string,
    access?: {
      userId?: string | null;
      guestPhone?: string;
      surpriseToken?: string;
    },
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: this.orderInclude(),
    });

    if (!order) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Order not found',
      });
    }

    if (!this.canAccess(order, access)) {
      throw new ForbiddenException({
        code: 'AUTH_UNAUTHORIZED',
        message: 'You do not have permission to view this order',
      });
    }

    return { data: this.serializeOrder(order) };
  }

  async getTracking(
    id: string,
    access?: {
      userId?: string | null;
      guestPhone?: string;
      surpriseToken?: string;
    },
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      select: {
        id: true,
        userId: true,
        senderPhone: true,
        guestPhone: true,
        surpriseToken: true,
        recipientLat: true,
        recipientLng: true,
        status: true,
        partner: {
          select: {
            id: true,
            name: true,
            profilePhoto: true,
            avgRating: true,
            phone: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Order not found',
      });
    }

    if (!this.canAccess(order, access)) {
      throw new ForbiddenException({
        code: 'AUTH_UNAUTHORIZED',
        message: 'You do not have permission to view this order',
      });
    }

    const location = await this.tracking.getLocation(id);
    const etaMinutes = location
      ? this.tracking.computeEta(
          location.lat,
          location.lng,
          order.recipientLat,
          order.recipientLng,
        )
      : null;

    return {
      data: {
        location,
        etaMinutes,
        status: order.status,
        recipient:
          order.recipientLat != null && order.recipientLng != null
            ? { lat: order.recipientLat, lng: order.recipientLng }
            : null,
        partner: order.partner
          ? {
              id: order.partner.id,
              name: order.partner.name,
              profilePhoto: order.partner.profilePhoto,
              avgRating: order.partner.avgRating,
              maskedPhone: this.maskPhone(order.partner.phone),
            }
          : null,
      },
    };
  }

  private maskPhone(phone: string) {
    if (phone.length < 8) return '***';
    return `${phone.slice(0, 4)}****${phone.slice(-2)}`;
  }

  async findByOrderNumber(
    orderNumber: string,
    access?: { userId?: string | null; guestPhone?: string },
  ) {
    const order = await this.prisma.order.findUnique({
      where: { orderNumber },
      include: this.orderInclude(),
    });

    if (!order) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Order not found',
      });
    }

    if (!this.canAccess(order, access)) {
      throw new ForbiddenException({
        code: 'AUTH_UNAUTHORIZED',
        message: 'You do not have permission to view this order',
      });
    }

    return { data: this.serializeOrder(order) };
  }

  async listForUser(userId: string, page = 1, limit = 20) {
    const take = Math.min(limit, 50);
    const skip = (page - 1) * take;

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: this.orderInclude(),
      }),
      this.prisma.order.count({ where: { userId } }),
    ]);

    return {
      data: orders.map((o) => this.serializeOrder(o)),
      meta: { page, limit: take, total, hasMore: skip + orders.length < total },
    };
  }

  private canAccess(
    order: {
      userId: string | null;
      senderPhone: string;
      guestPhone: string | null;
      surpriseToken: string | null;
    },
    access?: {
      userId?: string | null;
      guestPhone?: string;
      surpriseToken?: string;
    },
  ) {
    if (!access) return false;
    if (access.surpriseToken && order.surpriseToken === access.surpriseToken) {
      return true;
    }
    if (access.userId && order.userId === access.userId) return true;
    if (access.guestPhone && order.senderPhone === access.guestPhone)
      return true;
    return false;
  }

  private async resolveLineItems(
    items: CreateOrderInput['items'],
    cityId: string,
  ) {
    const resolved = [];

    for (const item of items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
        include: {
          variants: true,
          cityAvailability: { where: { cityId, isAvailable: true } },
        },
      });

      if (!product?.isActive || product.cityAvailability.length === 0) {
        throw new BadRequestException({
          code: 'PRODUCT_UNAVAILABLE',
          message: `Product unavailable in this city`,
          field: 'items',
        });
      }

      const variant =
        product.variants.find((v) => v.id === item.variantId) ??
        product.variants[0];

      if (!variant) {
        throw new BadRequestException({
          code: 'PRODUCT_NOT_FOUND',
          message: 'Product variant not found',
        });
      }

      if (item.variantId && variant.id !== item.variantId) {
        throw new BadRequestException({
          code: 'VALIDATION_ERROR',
          message: 'Invalid variant for product',
        });
      }

      const unitPrice = variant.basePrice;
      resolved.push({
        productId: product.id,
        variantId: variant.id,
        quantity: item.quantity,
        unitPrice,
        totalPrice: unitPrice * item.quantity,
        customNote: item.customNote,
      });
    }

    return resolved;
  }

  private async generateOrderNumber() {
    const date = new Date();
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');
    const d = String(date.getUTCDate()).padStart(2, '0');
    const prefix = `JH-${y}${m}${d}`;

    const count = await this.prisma.order.count({
      where: {
        orderNumber: { startsWith: prefix },
      },
    });

    return `${prefix}-${String(count + 1).padStart(4, '0')}`;
  }

  private orderInclude() {
    return {
      partner: {
        select: {
          id: true,
          name: true,
          profilePhoto: true,
          avgRating: true,
          phone: true,
        },
      },
      items: {
        include: {
          product: { select: { name: true, slug: true, images: { take: 1 } } },
          variant: { select: { name: true } },
        },
      },
      city: { select: { name: true, slug: true } },
      statusHistory: { orderBy: { createdAt: 'asc' as const } },
      payment: true,
    };
  }

  private serializeOrder(order: {
    id: string;
    orderNumber: string;
    status: string;
    paymentStatus: string;
    paymentMethod: string | null;
    paymentVerifiedAt: Date | null;
    isSurprise: boolean;
    surpriseConfirmedAt: Date | null;
    recipientName: string;
    recipientPhone: string;
    recipientAddress: string | null;
    recipientLandmark: string | null;
    recipientLat: number | null;
    recipientLng: number | null;
    senderName: string;
    senderPhone: string;
    senderMessage: string | null;
    deliveryDate: Date | null;
    deliverySlot: string | null;
    subtotal: number;
    deliveryFee: number;
    discount: number;
    total: number;
    city: { name: string; slug: string };
    items: unknown[];
    statusHistory: unknown[];
    payment: unknown;
    partner?: {
      id: string;
      name: string;
      profilePhoto: string | null;
      avgRating: number;
      phone: string;
    } | null;
    createdAt: Date;
  }) {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      paymentVerifiedAt: order.paymentVerifiedAt,
      isSurprise: order.isSurprise,
      surpriseConfirmedAt: order.surpriseConfirmedAt,
      recipientName: order.recipientName,
      recipientPhone: order.recipientPhone,
      recipientAddress: order.recipientAddress,
      recipientLandmark: order.recipientLandmark,
      recipientLat: order.recipientLat,
      recipientLng: order.recipientLng,
      senderName: order.senderName,
      senderPhone: order.senderPhone,
      senderMessage: order.senderMessage,
      deliveryDate: order.deliveryDate,
      deliverySlot: order.deliverySlot,
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      discount: order.discount,
      total: order.total,
      city: order.city,
      items: order.items,
      statusHistory: order.statusHistory,
      payment: order.payment,
      partner: order.partner
        ? {
            id: order.partner.id,
            name: order.partner.name,
            profilePhoto: order.partner.profilePhoto,
            avgRating: order.partner.avgRating,
            maskedPhone: this.maskPhone(order.partner.phone),
          }
        : null,
      createdAt: order.createdAt,
    };
  }
}
