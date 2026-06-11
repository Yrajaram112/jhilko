import { Module } from '@nestjs/common';
import { EscrowQueueService } from './escrow-queue.service';

@Module({
  providers: [EscrowQueueService],
  exports: [EscrowQueueService],
})
export class EscrowModule {}
