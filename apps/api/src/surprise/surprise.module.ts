import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module';
import { QueuesModule } from '../queues/queues.module';
import { SurpriseController } from './surprise.controller';
import { SurpriseService } from './surprise.service';

@Module({
  imports: [NotificationsModule, QueuesModule],
  controllers: [SurpriseController],
  providers: [SurpriseService],
})
export class SurpriseModule {}
