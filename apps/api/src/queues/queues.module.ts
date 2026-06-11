import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module';
import { SurpriseQueueService } from './surprise-queue.service';

@Module({
  imports: [NotificationsModule],
  providers: [SurpriseQueueService],
  exports: [SurpriseQueueService],
})
export class QueuesModule {}
