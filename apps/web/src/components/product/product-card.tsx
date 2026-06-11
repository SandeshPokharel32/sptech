import type { ProductSummary } from '@gadgethub/shared';
import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { AddToCartButton } from './add-to-cart-button';
import { discountPercent, Price } from './price';
import { WishlistButton } from './wishlist-button';

export function ProductCard({ product }: { product: ProductSummary }) {
  const discount = discountPercent(product.price, product.compareAt);

  return (
    <div className="group relative flex flex-col">
      {/* Soft image tile */}
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-square overflow-hidden rounded-2xl bg-tile"
      >
        <Image
          src={product.images[0] ?? ''}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {discount ? (
            <Badge variant="success">{discount}% OFF</Badge>
          ) : product.featured ? (
            <Badge variant="pink">Special</Badge>
          ) : null}
          {product.stock < 1 && <Badge variant="warning">Out of stock</Badge>}
        </div>
      </Link>

      <WishlistButton
        productId={product.id}
        className="absolute right-2 top-2 bg-background/0 hover:bg-background/60"
      />

      {/* Info */}
      <div className="flex flex-1 flex-col px-1 pt-3">
        <Link href={`/products/${product.slug}`} className="line-clamp-2 text-sm font-semibold leading-snug hover:text-accent">
          {product.name}
        </Link>
        <p className="mt-1 text-xs text-muted">
          {product.category.name} · {product.brand.name}
        </p>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <Price price={product.price} compareAt={product.compareAt} />
          <AddToCartButton
            product={product}
            size="icon"
            className="h-9 w-9 rounded-xl opacity-100 shadow-sm transition-opacity lg:opacity-0 lg:group-hover:opacity-100"
            aria-label={`Add ${product.name} to cart`}
          >
            <span className="sr-only">Add to cart</span>
          </AddToCartButton>
        </div>
      </div>
    </div>
  );
}
