import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { surpriseConfirmSchema } from '@jhilko/shared';
import { ZodValidationPipe } from 'nestjs-zod';
import { SurpriseService } from './surprise.service';

@Controller('surprise')
export class SurpriseController {
  constructor(private readonly surprise: SurpriseService) {}

  @Get(':token')
  @SkipThrottle()
  get(@Param('token') token: string) {
    return this.surprise.getByToken(token);
  }

  @Post(':token/confirm')
  @SkipThrottle()
  confirm(
    @Param('token') token: string,
    @Body(new ZodValidationPipe(surpriseConfirmSchema))
    body: Parameters<SurpriseService['confirm']>[1],
  ) {
    return this.surprise.confirm(token, body);
  }
}
