import { z } from 'zod';
import { DEFAULT_PAGE_SIZE, PRODUCT_SORT_OPTIONS } from '../constants';

/** Query params for GET /api/products — the URL is the source of truth for filter state. */
export const productQuerySchema = z.object({
  q: z.string().trim().max(200).optional(),
  category: z.string().trim().optional(),
  /** Comma-separated brand slugs, e.g. "apple,samsung" */
  brand: z.string().trim().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  inStock: z.coerce.boolean().optional(),
  /** Discounted products only (compareAt set). */
  deals: z.coerce.boolean().optional(),
  /** Attribute filters: comma-separated "Key:Value" pairs (OR within key, AND across keys). */
  spec: z.string().trim().max(400).optional(),
  sort: z.enum(PRODUCT_SORT_OPTIONS).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(DEFAULT_PAGE_SIZE),
});
export type ProductQuery = z.infer<typeof productQuerySchema>;

export interface PaginationMeta {
  total: number;
  page: number;
  pages: number;
  limit: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}
