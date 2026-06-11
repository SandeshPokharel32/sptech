import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  Paginated,
  ProductDetail,
  ProductFacets,
  ProductQuery,
  ProductSummary,
  SpecFacetValue,
} from '@gadgethub/shared';
import { SPEC_FACET_KEYS } from '@gadgethub/shared';
import { PrismaService } from '../../prisma/prisma.service';

/** Minimum query length before we use Postgres full-text search. */
const FTS_MIN_LENGTH = 3;

const summarySelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  compareAt: true,
  images: true,
  rating: true,
  stock: true,
  featured: true,
  category: { select: { name: true, slug: true } },
  brand: { select: { name: true, slug: true } },
};

/* Structural row/where types (instead of Prisma.* namespace types) so the API
   typechecks even before `prisma generate` has run. */
interface ProductRow {
  id: string;
  name: string;
  slug: string;
  price: unknown; // Prisma.Decimal
  compareAt: unknown | null;
  images: string[];
  rating: number;
  stock: number;
  featured: boolean;
  category: { name: string; slug: string };
  brand: { name: string; slug: string };
}

interface ProductWhere {
  category?: { slug: string };
  brand?: { slug: { in: string[] } };
  price?: { gte?: number; lte?: number };
  stock?: { gt: number };
  compareAt?: { not: null };
  id?: { in: string[] };
  OR?: Array<Record<string, unknown>>;
  AND?: Array<Record<string, unknown>>;
}

/** Parse "Key:Value,Key:Value" into key -> values[] (OR within key, AND across keys). */
export function parseSpecParam(spec: string | undefined): Map<string, string[]> {
  const map = new Map<string, string[]>();
  if (!spec) return map;
  for (const pair of spec.split(',')) {
    const idx = pair.indexOf(':');
    if (idx < 1) continue;
    const key = pair.slice(0, idx).trim();
    const value = pair.slice(idx + 1).trim();
    if (!key || !value) continue;
    map.set(key, [...(map.get(key) ?? []), value]);
  }
  return map;
}

interface FacetRow {
  name: string;
  slug: string;
  _count: { products: number };
}

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    query: ProductQuery,
  ): Promise<Paginated<ProductSummary> & { facets: ProductFacets }> {
    const where = await this.buildWhere(query);

    const orderBy: Record<string, 'asc' | 'desc'> =
      query.sort === 'price_asc'
        ? { price: 'asc' }
        : query.sort === 'price_desc'
          ? { price: 'desc' }
          : query.sort === 'rating'
            ? { rating: 'desc' }
            : { createdAt: 'desc' };

    const [total, rows, facets] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        orderBy,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        select: summarySelect,
      }),
      this.buildFacets(query),
    ]);

    return {
      data: (rows as ProductRow[]).map((r) => this.toSummary(r)),
      meta: {
        total,
        page: query.page,
        pages: Math.max(1, Math.ceil(total / query.limit)),
        limit: query.limit,
      },
      facets,
    };
  }

  async bySlug(slug: string): Promise<ProductDetail> {
    const product = (await this.prisma.product.findUnique({
      where: { slug },
      select: { ...summarySelect, description: true, specs: true, categoryId: true },
    })) as (ProductRow & { description: string; specs: unknown; categoryId: string }) | null;
    if (!product) throw new NotFoundException('Product not found');

    const related = (await this.prisma.product.findMany({
      where: { categoryId: product.categoryId, id: { not: product.id } },
      orderBy: { rating: 'desc' },
      take: 4,
      select: summarySelect,
    })) as ProductRow[];

    return {
      ...this.toSummary(product),
      description: product.description,
      specs: (product.specs ?? {}) as Record<string, string>,
      related: related.map((r) => this.toSummary(r)),
    };
  }

  /** Builds the Prisma where clause; uses Postgres FTS for queries >= 3 chars. */
  private async buildWhere(query: ProductQuery): Promise<ProductWhere> {
    const where: ProductWhere = {};

    if (query.category) where.category = { slug: query.category };
    if (query.brand) {
      const slugs = query.brand.split(',').filter(Boolean);
      if (slugs.length) where.brand = { slug: { in: slugs } };
    }
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.price = {
        ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
        ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
      };
    }
    if (query.inStock) where.stock = { gt: 0 };
    if (query.deals) where.compareAt = { not: null };

    // Spec attribute filters via JSONB path equality (specs->>'Key' = value).
    const specFilters = parseSpecParam(query.spec);
    if (specFilters.size > 0) {
      where.AND = [...specFilters.entries()].map(([key, values]) => ({
        OR: values.map((value) => ({ specs: { path: [key], equals: value } })),
      }));
    }

    const q = query.q?.trim();
    if (q) {
      if (q.length >= FTS_MIN_LENGTH) {
        const ids = await this.searchIds(q);
        where.id = { in: ids };
      } else {
        where.OR = [
          { name: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
        ];
      }
    }
    return where;
  }

  /** Full-text search against the GIN index (see migration product_fts). */
  private async searchIds(q: string): Promise<string[]> {
    const rows = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT id FROM "Product"
      WHERE to_tsvector('english', "name" || ' ' || "description")
        @@ plainto_tsquery('english', ${q})
      ORDER BY ts_rank(
        to_tsvector('english', "name" || ' ' || "description"),
        plainto_tsquery('english', ${q})
      ) DESC
      LIMIT 200
    `;
    return rows.map((r: { id: string }) => r.id);
  }

  /** Facet counts computed over the query minus each facet's own dimension. */
  private async buildFacets(query: ProductQuery): Promise<ProductFacets> {
    const baseWhere = await this.buildWhere({ ...query, category: undefined, brand: undefined });
    const specBaseWhere = await this.buildWhere({ ...query, spec: undefined });

    const [categories, brands, priceAgg, specs] = await Promise.all([
      this.prisma.category.findMany({
        select: { name: true, slug: true, _count: { select: { products: { where: baseWhere } } } },
        orderBy: { name: 'asc' },
      }) as Promise<FacetRow[]>,
      this.prisma.brand.findMany({
        select: { name: true, slug: true, _count: { select: { products: { where: baseWhere } } } },
        orderBy: { name: 'asc' },
      }) as Promise<FacetRow[]>,
      this.prisma.product.aggregate({ _min: { price: true }, _max: { price: true } }),
      this.buildSpecFacets(specBaseWhere),
    ]);

    return {
      categories: categories
        .map((c) => ({ slug: c.slug, name: c.name, count: c._count.products }))
        .filter((c) => c.count > 0),
      brands: brands
        .map((b) => ({ slug: b.slug, name: b.name, count: b._count.products }))
        .filter((b) => b.count > 0),
      price: {
        min: Number(priceAgg._min.price ?? 0),
        max: Number(priceAgg._max.price ?? 0),
      },
      specs,
    };
  }

  /**
   * Value counts for whitelisted spec keys, aggregated in-process.
   * Fine below ~10k products (ARCHITECTURE.md §4); move to attribute tables beyond.
   */
  private async buildSpecFacets(where: ProductWhere): Promise<Record<string, SpecFacetValue[]>> {
    const rows = (await this.prisma.product.findMany({
      where,
      select: { specs: true },
      take: 2000,
    })) as Array<{ specs: Record<string, string> | null }>;

    const result: Record<string, SpecFacetValue[]> = {};
    for (const key of SPEC_FACET_KEYS) {
      const counts = new Map<string, number>();
      for (const row of rows) {
        const value = row.specs?.[key];
        if (typeof value === 'string' && value) counts.set(value, (counts.get(value) ?? 0) + 1);
      }
      if (counts.size > 1) {
        result[key] = [...counts.entries()]
          .map(([value, count]) => ({ value, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 12);
      }
    }
    return result;
  }

  /** Top products for a brand (brand store pages). */
  async byBrand(brandSlug: string, take = 8): Promise<ProductSummary[]> {
    const rows = (await this.prisma.product.findMany({
      where: { brand: { slug: brandSlug } },
      orderBy: { rating: 'desc' },
      take,
      select: summarySelect,
    })) as ProductRow[];
    return rows.map((r) => this.toSummary(r));
  }

  private toSummary(row: ProductRow): ProductSummary {
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      price: Number(row.price),
      compareAt: row.compareAt === null ? null : Number(row.compareAt),
      images: row.images,
      rating: row.rating,
      stock: row.stock,
      featured: row.featured,
      category: row.category,
      brand: row.brand,
    };
  }
}
