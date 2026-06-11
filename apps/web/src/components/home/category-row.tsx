'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';

export interface CategoryTile {
  name: string;
  slug: string;
  image: string | null;
  count: number;
}

/** Horizontal category rail: soft tiles with product imagery. */
export function CategoryRow({
  categories,
  title = 'Shop by Category',
}: {
  categories: CategoryTile[];
  title?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => trackRef.current?.scrollBy({ left: dir * 420, behavior: 'smooth' });

  if (!categories.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
        <div className="flex items-center gap-3">
          <div className="hidden gap-2 sm:flex">
            <button
              onClick={() => scroll(-1)}
              aria-label="Scroll categories left"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-tile text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => scroll(1)}
              aria-label="Scroll categories right"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-tile text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-accent underline underline-offset-4 hover:no-underline"
          >
            View all
          </Link>
        </div>
      </div>

      <div
        ref={trackRef}
        className="-mx-4 flex snap-x gap-4 overflow-x-auto scroll-smooth px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((c) => (
          <Link key={c.slug} href={`/products?category=${c.slug}`} className="group w-32 shrink-0 snap-start sm:w-36">
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-tile shadow-sm transition-shadow group-hover:shadow-md">
              {c.image && (
                <Image
                  src={c.image}
                  alt={c.name}
                  fill
                  sizes="144px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
            </div>
            <p className="mt-2.5 text-center text-sm font-medium group-hover:text-accent">{c.name}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
