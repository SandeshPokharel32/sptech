import type { ProductSummary } from '@gadgethub/shared';
import { Flame } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { discountPercent } from '@/components/product/price';
import { Badge } from '@/components/ui/badge';
import { formatNpr } from '@/lib/utils';

/** Dark accent banner with compact deal tiles — visually distinct from the grids. */
export function DealsBanner({ products }: { products: ProductSummary[] }) {
  if (!products.length) return null;

  return (
    <div
      data-reveal
      className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1220] via-[#0e1a36] to-[#1e3a8a] p-7 text-white sm:p-10"
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium">
            <Flame className="h-3.5 w-3.5 text-amber-400" /> Limited-time deals
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold">Deals of the week</h2>
          <p className="mt-1 text-sm text-white/60">Genuine stock, real discounts — gone when they&apos;re gone.</p>
        </div>
        <Link href="/products" className="text-sm font-medium text-white/80 underline-offset-4 hover:underline">
          View all products
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.slice(0, 4).map((p) => {
          const discount = discountPercent(p.price, p.compareAt);
          return (
            <Link
              key={p.id}
              href={`/products/${p.slug}`}
              className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur transition-colors hover:bg-white/10"
            >
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white/10">
                <Image src={p.images[0] ?? ''} alt={p.name} fill sizes="80px" className="object-cover" />
                {discount && (
                  <Badge variant="accent" className="absolute left-1 top-1 px-1.5 text-[10px]">
                    -{discount}%
                  </Badge>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{p.name}</p>
                <p className="mt-1 text-sm font-semibold">{formatNpr(p.price)}</p>
                {p.compareAt && (
                  <p className="text-xs text-white/45 line-through">{formatNpr(p.compareAt)}</p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
