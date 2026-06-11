import { Injectable } from '@nestjs/common';
import { CACHE_TTL } from '@jhilko/shared';
import { CacheService } from '../cache/cache.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CitiesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async findActive() {
    return this.cache.getCachedOrFetch(
      'cities:active',
      CACHE_TTL.CITIES_ACTIVE,
      async () => {
        const cities = await this.prisma.city.findMany({
          where: { isActive: true },
          orderBy: { name: 'asc' },
          select: {
            id: true,
            name: true,
            nameNe: true,
            slug: true,
            latitude: true,
            longitude: true,
            isActive: true,
            district: { select: { name: true, nameNe: true } },
          },
        });
        return cities;
      },
    );
  }
}
