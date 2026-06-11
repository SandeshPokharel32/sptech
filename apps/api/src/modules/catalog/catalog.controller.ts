import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import type { BrandDetailDto, BrandDto, CategoryDto } from '@gadgethub/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { ProductsService } from '../products/products.service';

interface CatalogRow {
  id: string;
  name: string;
  slug: string;
  _count: { products: number };
}

interface BrandRow {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
}

@Controller()
export class CatalogController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly products: ProductsService,
  ) {}

  @Get('categories')
  async categories(): Promise<CategoryDto[]> {
    const rows = (await this.prisma.category.findMany({
      select: { id: true, name: true, slug: true, _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    })) as CatalogRow[];
    return rows.map((r) => ({ id: r.id, name: r.name, slug: r.slug, productCount: r._count.products }));
  }

  @Get('brands')
  async brands(): Promise<BrandDto[]> {
    const rows = (await this.prisma.brand.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        tagline: true,
        _count: { select: { products: true } },
      },
      orderBy: { name: 'asc' },
    })) as Array<CatalogRow & { tagline: string | null }>;
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      tagline: r.tagline,
      productCount: r._count.products,
    }));
  }

  /** Brand store page data: profile + stats + per-category counts + featured products. */
  @Get('brands/:slug')
  async brand(@Param('slug') slug: string): Promise<BrandDetailDto> {
    const brand = (await this.prisma.brand.findUnique({ where: { slug } })) as BrandRow | null;
    if (!brand) throw new NotFoundException('Brand not found');

    const [agg, categories, featured] = await Promise.all([
      this.prisma.product.aggregate({
        where: { brandId: brand.id },
        _count: true,
        _min: { price: true },
        _max: { price: true },
      }) as Promise<{ _count: number; _min: { price: unknown }; _max: { price: unknown } }>,
      this.prisma.category.findMany({
        select: {
          name: true,
          slug: true,
          _count: { select: { products: { where: { brandId: brand.id } } } },
        },
        orderBy: { name: 'asc' },
      }) as Promise<Array<{ name: string; slug: string; _count: { products: number } }>>,
      this.products.byBrand(slug, 8),
    ]);

    return {
      id: brand.id,
      name: brand.name,
      slug: brand.slug,
      tagline: brand.tagline,
      description: brand.description,
      productCount: agg._count,
      priceMin: Number(agg._min.price ?? 0),
      priceMax: Number(agg._max.price ?? 0),
      categories: categories
        .map((c) => ({ slug: c.slug, name: c.name, count: c._count.products }))
        .filter((c) => c.count > 0),
      featured,
    };
  }
}
