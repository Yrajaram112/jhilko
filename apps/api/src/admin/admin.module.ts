import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { PromosModule } from '../promos/promo.module';
import { SettingsModule } from '../settings/settings.module';
import { OrderStatusModule } from '../orders/order-status.module';
import { UploadModule } from '../upload/upload.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { AdminAnalyticsService } from './admin-analytics.service';
import { AdminAuthService } from './admin-auth.service';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminJwtGuard } from './guards/admin-jwt.guard';
import { AdminJwtStrategy } from './strategies/admin-jwt.strategy';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'admin-jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
      }),
    }),
    OrderStatusModule,
    UploadModule,
    NotificationsModule,
    PromosModule,
    SettingsModule,
  ],
  controllers: [AdminController],
  providers: [
    AdminAuthService,
    AdminService,
    AdminAnalyticsService,
    AdminJwtStrategy,
    AdminJwtGuard,
  ],
})
export class AdminModule {}
