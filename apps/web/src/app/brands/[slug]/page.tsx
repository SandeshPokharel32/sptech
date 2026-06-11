import type { BrandDetailDto, Paginated, ProductFacets, ProductSummary } from '@gadgethub/shared';
import type { Metadata } from 'next';
import { ArrowRight, BadgeCheck, Package, Tags } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductRail } from '@/components/home/product-rail';
import { ScrollReveal } from '@/components/home/scroll-reveal';
import { ProductGrid } from '@/components/product/product-grid';
import { Button } from '@/components/ui/button';
import { serverApi } from '@/lib/api';
import { brandGradient } from '@/lib/brand-theme';
import { formatNpr } from '@/lib/utils';

export const revalidate = 300;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const brand = await serverApi<BrandDetailDto>(`/brands/${slug}`, 300);
  return brand
    ? {
        title: `${brand.name} Store`,
        description: brand.description ?? `Shop genuine ${brand.name} products with official warranty.`,
      }
    : { title: 'Brand' };
}

export default async function BrandPage({ params }: Props) {
  const { slug } = await params;
  const [brand, listing] = await Promise.all([
    serverApi<BrandDetailDto>(`/brands/${slug}`, 300),
    serverApi<Paginated<ProductSummary> & { facets: ProductFacets }>(
      `/products?brand=${slug}&sort=rating&limit=12`,
      300,
    ),
  ]);
  if (!brand) notFound();

  const products = listing?.data ?? [];

  return (
    <main>
      {/* Brand hero */}
      <section className={`relative overflow-hidden bg-gradient-to-br text-white ${brandGradient(brand.slug)}`}>
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
          <nav className="text-sm text-white/60" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-white">Main</Link>
            <span className="mx-1.5">/</span>
            <Link href="/brands" className="hover:text-white">Brands</Link>
            <span className="mx-1.5">/</span>
            <span className="text-white">{brand.name}</span>
          </nav>

          <div className="mt-6 flex flex-wrap items-center gap-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/15 font-display text-4xl font-bold backdrop-blur">
              {brand.name.charAt(0)}
            </div>
            <div>
              <h1 className="flex items-center gap-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                {brand.name}
                <BadgeCheck className="h-7 w-7 text-white/80" aria-label="Authorized reseller" />
              </h1>
              {brand.tagline && <p className="mt-1 text-lg text-white/75">{brand.tagline}</p>}
            </div>
          </div>

          {brand.description && (
            <p className="mt-6 max-w-2xl leading-relaxed text-white/80">{brand.description}</p>
          )}

          {/* Stats */}
          <div className="mt-8 flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur">
              <Package className="h-4 w-4" /> {brand.productCount} products
            </span>
            {brand.priceMax > 0 && (
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur">
                <Tags className="h-4 w-4" /> {formatNpr(brand.priceMin)} – {formatNpr(brand.priceMax)}
              </span>
            )}
          </div>

          {/* Category chips within brand */}
          {brand.categories.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {brand.categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/products?brand=${brand.slug}&category=${c.slug}`}
                  className="rounded-full border border-white/25 px-4 py-1.5 text-sm transition-colors hover:bg-white hover:text-foreground"
                >
                  {c.name} ({c.count})
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured rail */}
      {brand.featured.length > 0 && (
        <ScrollReveal className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <h2 data-reveal className="mb-6 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Best of {brand.name}
          </h2>
          <ProductRail products={brand.featured} viewAllHref={`/products?brand=${brand.slug}&sort=rating`} />
        </ScrollReveal>
      )}

      {/* Full grid */}
      {products.length > 0 && (
        <ScrollReveal className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <h2 data-reveal className="mb-6 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            All {brand.name} products
          </h2>
          <ProductGrid products={products} />
          {(listing?.meta.total ?? 0) > products.length && (
            <div className="mt-8 text-center">
              <Link href={`/products?brand=${brand.slug}`}>
                <Button size="lg" variant="outline">
                  View all {listing?.meta.total} in catalog <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}
        </ScrollReveal>
      )}
    </main>
  );
}
