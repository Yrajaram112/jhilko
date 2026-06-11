import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module';
import { PaymentsModule } from '../payments/payments.module';
import { QueuesModule } from '../queues/queues.module';
import { PromosModule } from '../promos/promo.module';
import { TrackingModule } from '../tracking/tracking.module';
import { OrderStatusModule } from './order-status.module';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [
    OrderStatusModule,
    NotificationsModule,
    PaymentsModule,
    QueuesModule,
    TrackingModule,
    PromosModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
