import type { BrandDto } from '@gadgethub/shared';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { brandGradient } from '@/lib/brand-theme';

export function BrandStores({ brands }: { brands: BrandDto[] }) {
  if (!brands.length) return null;

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {brands.map((brand) => (
        <Link
          key={brand.id}
          data-reveal
          href={`/brands/${brand.slug}`}
          className="group relative overflow-hidden rounded-2xl bg-tile p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
        >
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-xl font-bold text-white shadow-inner ${brandGradient(brand.slug)}`}
          >
            {brand.name.charAt(0)}
          </div>
          <p className="mt-4 font-display font-semibold">{brand.name}</p>
          <p className="mt-0.5 line-clamp-1 text-xs text-muted">
            {brand.tagline ?? `${brand.productCount} products`}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            Visit store <ArrowRight className="h-3 w-3" />
          </span>
          <div
            className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-30 ${brandGradient(brand.slug)}`}
          />
        </Link>
      ))}
    </div>
  );
}
