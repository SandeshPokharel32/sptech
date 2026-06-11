import { Controller, Get, Param, Query } from '@nestjs/common';
import type { ProductQuery } from '@gadgethub/shared';
import { productQuerySchema } from '@gadgethub/shared';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(@Query(new ZodValidationPipe(productQuerySchema)) query: ProductQuery) {
    return this.products.list(query);
  }

  @Get(':slug')
  bySlug(@Param('slug') slug: string) {
    return this.products.bySlug(slug);
  }
}
