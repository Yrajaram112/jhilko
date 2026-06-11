import { Module } from '@nestjs/common';
import { SettingsModule } from '../settings/settings.module';
import { PromoController } from './promo.controller';
import { PromoService } from './promo.service';

@Module({
  imports: [SettingsModule],
  controllers: [PromoController],
  providers: [PromoService],
  exports: [PromoService],
})
export class PromosModule {}
