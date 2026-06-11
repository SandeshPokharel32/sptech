import { BadRequestException } from '@nestjs/common';
import { productQuerySchema, registerSchema } from '@gadgethub/shared';
import { ZodValidationPipe } from './zod-validation.pipe';

describe('ZodValidationPipe', () => {
  it('applies defaults and coercion for product queries', () => {
    const pipe = new ZodValidationPipe(productQuerySchema);
    const result = pipe.transform({ minPrice: '1000', page: '2' });
    expect(result).toMatchObject({ minPrice: 1000, page: 2, limit: 12, sort: 'newest' });
  });

  it('rejects invalid registration payloads with field errors', () => {
    const pipe = new ZodValidationPipe(registerSchema);
    expect(() => pipe.transform({ name: 'A', email: 'nope', password: 'short' })).toThrow(
      BadRequestException,
    );
  });
});
