import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { EsewaService } from './esewa.service';

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService, EsewaService],
})
export class PaymentsModule {}
