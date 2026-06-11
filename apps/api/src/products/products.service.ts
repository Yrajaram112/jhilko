import { Injectable, NotFoundException } from '@nestjs/common';
import { CACHE_TTL } from '@jhilko/shared';
import { CacheService } from '../cache/cache.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async getCategories() {
    return this.cache.getCachedOrFetch(
      'categories:all',
      CACHE_TTL.CATEGORIES,
      async () => {
        return this.prisma.category.findMany({
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            name: true,
            nameNe: true,
            slug: true,
            icon: true,
            imageUrl: true,
          },
        });
      },
    );
  }

  async findByCity(params: {
    citySlug: string;
    category?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = params.page ?? 1;
    const limit = Math.min(params.limit ?? 20, 50);
    const skip = (page - 1) * limit;

    const city = await this.prisma.city.findUnique({
      where: { slug: params.citySlug },
    });
    if (!city) {
      throw new NotFoundException({
        code: 'ORDER_CITY_NOT_COVERED',
        message: 'City not found',
      });
    }

    const cacheKey = `products:city:${city.id}:cat:${params.category ?? 'all'}:q:${params.search ?? ''}:p:${page}`;
    return this.cache.getCachedOrFetch(
      cacheKey,
      CACHE_TTL.PRODUCTS_BY_CITY,
      async () => {
        const where = {
          isActive: true,
          cityAvailability: { some: { cityId: city.id, isAvailable: true } },
          ...(params.category ? { category: { slug: params.category } } : {}),
          ...(params.search
            ? {
                OR: [
                  {
                    name: {
                      contains: params.search,
                      mode: 'insensitive' as const,
                    },
                  },
                  {
                    nameNe: {
                      contains: params.search,
                      mode: 'insensitive' as const,
                    },
                  },
                ],
              }
            : {}),
        };

        const [products, total] = await Promise.all([
          this.prisma.product.findMany({
            where,
            skip,
            take: limit,
            orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
            select: {
              id: true,
              name: true,
              nameNe: true,
              slug: true,
              isFeatured: true,
              category: { select: { name: true, slug: true } },
              images: {
                where: { isPrimary: true },
                take: 1,
                select: { url: true, alt: true },
              },
              variants: {
                orderBy: { basePrice: 'asc' },
                take: 1,
                select: { id: true, name: true, basePrice: true },
              },
            },
          }),
          this.prisma.product.count({ where }),
        ]);

        return {
          products,
          meta: { page, limit, total, hasMore: skip + products.length < total },
        };
      },
    );
  }

  async findBySlug(slug: string, citySlug?: string) {
    const cacheKey = `product:${slug}:city:${citySlug ?? 'any'}`;
    const product = await this.cache.getCachedOrFetch(
      cacheKey,
      CACHE_TTL.PRODUCT_DETAIL,
      async () => {
        const found = await this.prisma.product.findUnique({
          where: { slug },
          include: {
            category: {
              select: { id: true, name: true, nameNe: true, slug: true },
            },
            images: { orderBy: { sortOrder: 'asc' } },
            variants: { orderBy: { basePrice: 'asc' } },
            cityAvailability: citySlug
              ? {
                  where: { city: { slug: citySlug }, isAvailable: true },
                  include: {
                    city: { select: { id: true, slug: true, name: true } },
                  },
                }
              : {
                  include: {
                    city: { select: { id: true, slug: true, name: true } },
                  },
                },
          },
        });
        if (!found || !found.isActive) return null;
        return found;
      },
    );

    if (!product) {
      throw new NotFoundException({
        code: 'PRODUCT_NOT_FOUND',
        message: 'Product not found',
      });
    }

    if (citySlug) {
      const available = product.cityAvailability.some((a) => a.isAvailable);
      if (!available) {
        throw new NotFoundException({
          code: 'PRODUCT_UNAVAILABLE',
          message: 'This product is not available in the selected city',
        });
      }
    }

    return product;
  }
}
