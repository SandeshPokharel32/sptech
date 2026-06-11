import { Body, Controller, Get, Post, Query, Res, UseGuards } from '@nestjs/common';
import type { InitiatePaymentInput } from '@gadgethub/shared';
import { initiatePaymentSchema } from '@gadgethub/shared';
import type { Response } from 'express';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaymentsService } from './payments.service';

@Controller('payments/esewa')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('initiate')
  @UseGuards(JwtAuthGuard)
  initiate(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(initiatePaymentSchema)) input: InitiatePaymentInput,
  ) {
    return this.payments.initiate(user.id, input.orderId);
  }

  /** eSewa redirects the customer here after a successful payment (?data=<base64>). */
  @Get('callback')
  async callback(@Query('data') data: string | undefined, @Res() res: Response) {
    const redirect = await this.payments.handleCallback(data);
    return res.redirect(redirect);
  }

  /** eSewa redirects here on failure/cancel. */
  @Get('failure')
  async failure(@Query('oid') orderId: string | undefined, @Res() res: Response) {
    const redirect = await this.payments.handleFailure(orderId);
    return res.redirect(redirect);
  }
}
