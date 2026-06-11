import type { BrandDto } from '@gadgethub/shared';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { serverApi } from '@/lib/api';
import { brandGradient } from '@/lib/brand-theme';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Brand Stores',
  description: 'Shop laptops and gadgets by brand — Apple, Dell, HP, Lenovo, Asus, Acer, MSI and more.',
};

export default async function BrandsPage() {
  const brands = await serverApi<BrandDto[]>('/brands', 300);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <nav className="text-sm text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">Main</Link>
        <span className="mx-1.5">/</span>
        <span className="text-foreground">Brands</span>
      </nav>
      <h1 className="mb-2 mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
        Brand Stores
      </h1>
      <p className="mb-8 max-w-2xl text-muted">
        Every brand we carry, in one place — official stock with full warranty.
      </p>

      {!brands ? (
        <p className="rounded-2xl bg-tile p-10 text-center text-sm text-muted">
          Couldn&apos;t reach the store API. Make sure it&apos;s running, then refresh.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/brands/${brand.slug}`}
              className="group relative overflow-hidden rounded-3xl bg-tile p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-2xl font-bold text-white ${brandGradient(brand.slug)}`}
                >
                  {brand.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="font-display text-lg font-bold">{brand.name}</p>
                  {brand.tagline && <p className="truncate text-sm text-muted">{brand.tagline}</p>}
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between">
                <span className="text-sm text-muted">{brand.productCount} products</span>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-accent">
                  Visit store
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
              <div
                className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-25 ${brandGradient(brand.slug)}`}
              />
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
