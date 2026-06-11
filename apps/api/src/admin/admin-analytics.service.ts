import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

function startOfDay(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function daysAgo(n: number) {
  const d = startOfDay();
  d.setDate(d.getDate() - n);
  return d;
}

@Injectable()
export class AdminAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async dashboard() {
    const today = startOfDay();
    const weekAgo = daysAgo(7);
    const monthAgo = daysAgo(30);

    const [
      ordersToday,
      ordersWeek,
      ordersMonth,
      revenueToday,
      revenueWeek,
      revenueMonth,
      pendingKyc,
      failedDeliveries,
      topProducts,
      ordersByCity,
    ] = await Promise.all([
      this.prisma.order.count({ where: { createdAt: { gte: today } } }),
      this.prisma.order.count({ where: { createdAt: { gte: weekAgo } } }),
      this.prisma.order.count({ where: { createdAt: { gte: monthAgo } } }),
      this.sumRevenue(today),
      this.sumRevenue(weekAgo),
      this.sumRevenue(monthAgo),
      this.prisma.partner.count({ where: { kycStatus: 'UNDER_REVIEW' } }),
      this.prisma.order.count({
        where: { status: { in: ['DELIVERY_FAILED', 'DELIVERY_ATTEMPTED'] } },
      }),
      this.topProducts(monthAgo),
      this.ordersByCity(monthAgo),
    ]);

    return {
      data: {
        orders: { today: ordersToday, week: ordersWeek, month: ordersMonth },
        revenue: {
          today: revenueToday,
          week: revenueWeek,
          month: revenueMonth,
        },
        pendingKyc,
        failedDeliveries,
        topProducts,
        ordersByCity,
      },
    };
  }

  async financeSummary() {
    const monthAgo = daysAgo(30);
    const paid = await this.prisma.order.aggregate({
      where: {
        paymentStatus: 'CONFIRMED',
        createdAt: { gte: monthAgo },
      },
      _sum: { total: true, deliveryFee: true, subtotal: true },
      _count: true,
    });

    const payouts = await this.prisma.payout.aggregate({
      where: { createdAt: { gte: monthAgo } },
      _sum: { amount: true },
      _count: true,
    });

    return {
      data: {
        orderCount: paid._count,
        grossRevenue: paid._sum.total ?? 0,
        subtotal: paid._sum.subtotal ?? 0,
        deliveryFees: paid._sum.deliveryFee ?? 0,
        partnerPayouts: payouts._sum.amount ?? 0,
        payoutCount: payouts._count,
      },
    };
  }

  private async sumRevenue(since: Date) {
    const r = await this.prisma.order.aggregate({
      where: { paymentStatus: 'CONFIRMED', createdAt: { gte: since } },
      _sum: { total: true },
    });
    return r._sum.total ?? 0;
  }

  private async topProducts(since: Date) {
    const items = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      where: { order: { createdAt: { gte: since } } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    });

    const products = await this.prisma.product.findMany({
      where: { id: { in: items.map((i) => i.productId) } },
      select: { id: true, name: true },
    });

    return items.map((i) => ({
      productId: i.productId,
      name: products.find((p) => p.id === i.productId)?.name ?? 'Unknown',
      quantity: i._sum.quantity ?? 0,
    }));
  }

  private async ordersByCity(since: Date) {
    const rows = await this.prisma.order.groupBy({
      by: ['cityId'],
      where: { createdAt: { gte: since } },
      _count: true,
    });

    const cities = await this.prisma.city.findMany({
      where: { id: { in: rows.map((r) => r.cityId) } },
      select: { id: true, name: true },
    });

    return rows.map((r) => ({
      cityId: r.cityId,
      name: cities.find((c) => c.id === r.cityId)?.name ?? 'Unknown',
      count: r._count,
    }));
  }
}
