import { Controller, Get, Query } from '@nestjs/common';
import { CitiesService } from './cities.service';

@Controller('cities')
export class CitiesController {
  constructor(private readonly cities: CitiesService) {}

  @Get()
  async list(@Query('active') active?: string) {
    if (active === 'true') {
      const cities = await this.cities.findActive();
      return { data: cities };
    }
    const cities = await this.cities.findActive();
    return { data: cities };
  }
}
