import { Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { NotificationDispatchService } from './notification-dispatch.service';
import { NotificationQueueService } from './notification-queue.service';
import { PushService } from './push.service';
import { SmsService } from './sms.service';

@Module({
  providers: [
    SmsService,
    EmailService,
    PushService,
    NotificationDispatchService,
    NotificationQueueService,
  ],
  exports: [SmsService, NotificationQueueService, PushService],
})
export class NotificationsModule {}
