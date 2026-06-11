import type { Paginated, ProductFacets, ProductSummary } from '@gadgethub/shared';
import type { Metadata } from 'next';
import Link from 'next/link';
import { FilterSidebar } from '@/components/filters/filter-sidebar';
import { Pagination } from '@/components/filters/pagination';
import { SortSelect } from '@/components/filters/sort-select';
import { ProductGrid } from '@/components/product/product-grid';
import { serverApi } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Catalog' };

type ListResponse = Paginated<ProductSummary> & { facets: ProductFacets };

const ALLOWED_PARAMS = ['q', 'category', 'brand', 'minPrice', 'maxPrice', 'inStock', 'deals', 'spec', 'sort', 'page'];

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const params: Record<string, string> = {};
  for (const key of ALLOWED_PARAMS) {
    const value = raw[key];
    if (typeof value === 'string' && value) params[key] = value;
  }

  const result = await serverApi<ListResponse>(`/products?${new URLSearchParams(params)}`);
  const products = result?.data ?? [];
  const facets = result?.facets ?? { categories: [], brands: [], price: { min: 0, max: 0 }, specs: {} };
  const meta = result?.meta ?? { total: 0, page: 1, pages: 1, limit: 12 };

  const activeFilters =
    (params.category ? 1 : 0) +
    (params.brand ? params.brand.split(',').filter(Boolean).length : 0) +
    (params.spec ? params.spec.split(',').filter(Boolean).length : 0) +
    (params.minPrice || params.maxPrice ? 1 : 0) +
    (params.inStock ? 1 : 0) +
    (params.deals ? 1 : 0);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Breadcrumb */}
      <nav className="text-sm text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">Main</Link>
        <span className="mx-1.5">/</span>
        <span className="text-foreground">Catalog</span>
      </nav>

      <div className="mb-7 mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          {params.q ? `“${params.q}”` : 'Catalog'}
          {activeFilters > 0 && (
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
              {activeFilters}
            </span>
          )}
        </h1>
        <SortSelect />
      </div>

      <div className="flex flex-col gap-8 lg:flex-row lg:gap-10">
        <FilterSidebar facets={facets} total={meta.total} />
        <div className="flex-1">
          {result === null ? (
            <p className="rounded-2xl bg-tile p-10 text-center text-sm text-muted">
              Couldn&apos;t reach the store API. Make sure it&apos;s running, then refresh.
            </p>
          ) : (
            <>
              <ProductGrid products={products} />
              <Pagination meta={meta} searchParams={params} />
            </>
          )}
        </div>
      </div>
    </main>
  );
}
