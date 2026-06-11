import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { EscrowModule } from '../escrow/escrow.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { OrderStatusModule } from '../orders/order-status.module';
import { UploadModule } from '../upload/upload.module';
import { KycService } from './kyc/kyc.service';
import { KycApprovedGuard } from './guards/kyc-approved.guard';
import { PartnerAuthService } from './partner-auth.service';
import { PartnerOrdersService } from './partner-orders.service';
import { PartnersController } from './partners.controller';
import { PartnerJwtStrategy } from './strategies/partner-jwt.strategy';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'partner-jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
      }),
    }),
    NotificationsModule,
    OrderStatusModule,
    EscrowModule,
    UploadModule,
  ],
  controllers: [PartnersController],
  providers: [
    PartnerAuthService,
    PartnerOrdersService,
    KycService,
    PartnerJwtStrategy,
    KycApprovedGuard,
  ],
  exports: [PartnerAuthService],
})
export class PartnersModule {}
