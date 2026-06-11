import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import type { CheckoutInput } from '@gadgethub/shared';
import { checkoutSchema } from '@gadgethub/shared';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OrdersService } from './orders.service';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  create(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(checkoutSchema)) input: CheckoutInput,
  ) {
    return this.orders.create(user.id, input);
  }

  @Get()
  list(@CurrentUser() user: JwtUser) {
    return this.orders.listForUser(user.id);
  }

  @Get(':id')
  detail(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.orders.detailForUser(user.id, id);
  }
}
