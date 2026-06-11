'use client';

import type { ProductSummary } from '@gadgethub/shared';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useRef } from 'react';
import { ProductCard } from '@/components/product/product-card';

/** Horizontal snap-scrolling rail with edge fades, arrows and a View-all link. */
export function ProductRail({
  products,
  viewAllHref,
}: {
  products: ProductSummary[];
  viewAllHref?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 1 | -1) =>
    trackRef.current?.scrollBy({ left: dir * 560, behavior: 'smooth' });

  if (!products.length) return null;

  return (
    <div className="relative" data-reveal>
      <div className="absolute -top-[3.6rem] right-0 flex items-center gap-3">
        <div className="hidden gap-2 sm:flex">
          <button
            onClick={() => scroll(-1)}
            aria-label="Scroll left"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-tile text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => scroll(1)}
            aria-label="Scroll right"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-tile text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="text-sm font-semibold text-accent underline underline-offset-4 hover:no-underline"
          >
            View all
          </Link>
        )}
      </div>

      <div
        ref={trackRef}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((p) => (
          <div key={p.id} className="w-60 shrink-0 snap-start sm:w-64">
            <ProductCard product={p} />
          </div>
        ))}
      </div>

      {/* Edge fades */}
      <div className="pointer-events-none absolute inset-y-0 -left-1 hidden w-10 bg-gradient-to-r from-background to-transparent lg:block" />
      <div className="pointer-events-none absolute inset-y-0 -right-1 hidden w-10 bg-gradient-to-l from-background to-transparent lg:block" />
    </div>
  );
}
