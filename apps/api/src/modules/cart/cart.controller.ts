import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import type { AddCartItemInput, MergeCartInput, UpdateCartItemInput } from '@gadgethub/shared';
import { addCartItemSchema, mergeCartSchema, updateCartItemSchema } from '@gadgethub/shared';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CartService } from './cart.service';

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get()
  get(@CurrentUser() user: JwtUser) {
    return this.cart.get(user.id);
  }

  @Post('items')
  addItem(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(addCartItemSchema)) input: AddCartItemInput,
  ) {
    return this.cart.addItem(user.id, input.productId, input.quantity);
  }

  @Patch('items/:productId')
  updateItem(
    @CurrentUser() user: JwtUser,
    @Param('productId') productId: string,
    @Body(new ZodValidationPipe(updateCartItemSchema)) input: UpdateCartItemInput,
  ) {
    return this.cart.updateItem(user.id, productId, input.quantity);
  }

  @Delete('items/:productId')
  removeItem(@CurrentUser() user: JwtUser, @Param('productId') productId: string) {
    return this.cart.removeItem(user.id, productId);
  }

  @Post('merge')
  merge(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(mergeCartSchema)) input: MergeCartInput,
  ) {
    return this.cart.merge(user.id, input);
  }
}
