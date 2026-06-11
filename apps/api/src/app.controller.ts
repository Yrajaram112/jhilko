import { Controller, Get } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello() {
    return { data: { message: this.appService.getHello() } };
  }

  @Get('health/sentry-test')
  @SkipThrottle()
  sentryTest() {
    throw new Error('Sentry test error from API');
  }
}
