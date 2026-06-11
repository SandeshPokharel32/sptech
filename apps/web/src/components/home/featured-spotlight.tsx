import type { ProductSummary } from '@gadgethub/shared';
import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { discountPercent } from '@/components/product/price';
import { ProductCard } from '@/components/product/product-card';
import { RatingStars } from '@/components/product/rating-stars';
import { Badge } from '@/components/ui/badge';
import { formatNpr } from '@/lib/utils';

/** Asymmetric layout: one large editorial card + a grid of compact cards. */
export function FeaturedSpotlight({ products }: { products: ProductSummary[] }) {
  const [hero, ...rest] = products;
  if (!hero) return null;
  const discount = discountPercent(hero.price, hero.compareAt);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Big editorial card */}
      <Link
        data-reveal
        href={`/products/${hero.slug}`}
        className="group relative flex min-h-[420px] flex-col justify-end overflow-hidden rounded-3xl bg-tile"
      >
        <Image
          src={hero.images[0] ?? ''}
          alt={hero.name}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
        <div className="relative p-7 text-white">
          <div className="mb-3 flex gap-2">
            <Badge className="bg-white/15 text-white backdrop-blur">{hero.brand.name}</Badge>
            {discount && <Badge variant="pink">-{discount}%</Badge>}
          </div>
          <h3 className="font-display text-2xl font-bold sm:text-3xl">{hero.name}</h3>
          <RatingStars rating={hero.rating} className="mt-2 [&_span]:text-white/70" />
          <div className="mt-3 flex items-center justify-between">
            <p className="text-xl font-semibold">
              {formatNpr(hero.price)}
              {hero.compareAt && hero.compareAt > hero.price && (
                <span className="ml-2 text-sm font-normal text-white/50 line-through">
                  {formatNpr(hero.compareAt)}
                </span>
              )}
            </p>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-black transition-transform duration-300 group-hover:rotate-45">
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </div>
        </div>
      </Link>

      {/* Compact grid */}
      <div className="grid grid-cols-2 gap-4">
        {rest.slice(0, 4).map((p) => (
          <div key={p.id} data-reveal>
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </div>
  );
}
