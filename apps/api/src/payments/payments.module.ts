import { Module } from '@nestjs/common';
import { IdempotencyService } from '../common/idempotency/idempotency.service';
import { NotificationsModule } from '../notifications/notifications.module';
import { OrderStatusModule } from '../orders/order-status.module';
import { QueuesModule } from '../queues/queues.module';
import { EsewaGateway } from './gateways/esewa.gateway';
import { KhaltiGateway } from './gateways/khalti.gateway';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

@Module({
  imports: [OrderStatusModule, NotificationsModule, QueuesModule],
  controllers: [PaymentsController],
  providers: [PaymentsService, EsewaGateway, KhaltiGateway, IdempotencyService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
