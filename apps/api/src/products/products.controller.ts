import { Controller, Get, Param, Query } from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller()
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get('categories')
  async categories() {
    const categories = await this.products.getCategories();
    return { data: categories };
  }

  @Get('products')
  async list(
    @Query('city') city: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    if (!city) {
      return {
        data: [],
        meta: { page: 1, limit: 20, total: 0, hasMore: false },
      };
    }
    const result = await this.products.findByCity({
      citySlug: city,
      category,
      search,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
    });
    return { data: result.products, meta: result.meta };
  }

  @Get('products/:slug')
  async detail(@Param('slug') slug: string, @Query('city') city?: string) {
    const product = await this.products.findBySlug(slug, city);
    return { data: product };
  }
}
