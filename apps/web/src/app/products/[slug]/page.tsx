import type { ProductDetail } from '@gadgethub/shared';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddToCartButton } from '@/components/product/add-to-cart-button';
import { discountPercent, Price } from '@/components/product/price';
import { ProductGallery } from '@/components/product/product-gallery';
import { ProductGrid } from '@/components/product/product-grid';
import { RatingStars } from '@/components/product/rating-stars';
import { WishlistButton } from '@/components/product/wishlist-button';
import { Badge } from '@/components/ui/badge';
import { serverApi } from '@/lib/api';

export const revalidate = 300;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await serverApi<ProductDetail>(`/products/${slug}`, 300);
  return product
    ? { title: product.name, description: product.description.slice(0, 160) }
    : { title: 'Product' };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await serverApi<ProductDetail>(`/products/${slug}`, 300);
  if (!product) notFound();

  const specs = Object.entries(product.specs);
  const discount = discountPercent(product.price, product.compareAt);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <nav className="mb-6 text-sm text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">Main</Link>
        <span className="mx-1.5">/</span>
        <Link href="/products" className="hover:text-foreground">Catalog</Link>
        <span className="mx-1.5">/</span>
        <Link href={`/products?category=${product.category.slug}`} className="hover:text-foreground">
          {product.category.name}
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative">
          <ProductGallery images={product.images} name={product.name} />
          <div className="absolute left-4 top-4 flex gap-2">
            {discount ? (
              <Badge variant="pink">-{discount}%</Badge>
            ) : product.featured ? (
              <Badge variant="pink">Special</Badge>
            ) : null}
          </div>
          <WishlistButton
            productId={product.id}
            className="absolute right-3 top-3 bg-background/70 backdrop-blur hover:bg-background"
          />
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <Badge>{product.brand.name}</Badge>
            {product.stock > 0 ? (
              product.stock <= 5 ? (
                <Badge variant="warning">Only {product.stock} left</Badge>
              ) : (
                <Badge variant="success">In stock</Badge>
              )
            ) : (
              <Badge variant="warning">Out of stock</Badge>
            )}
          </div>

          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-1 text-sm text-muted">{product.category.name}</p>
          <RatingStars rating={product.rating} className="mt-3" />
          <Price price={product.price} compareAt={product.compareAt} size="lg" className="mt-5" />
          <p className="mt-1 text-xs text-muted">
            Inclusive of all taxes · Free delivery in Kathmandu valley
          </p>

          <p className="mt-6 leading-relaxed text-muted">{product.description}</p>

          <div className="mt-8 flex items-center gap-3">
            <AddToCartButton product={product} size="lg" className="flex-1 sm:flex-none sm:px-12" />
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-tile">
              <WishlistButton productId={product.id} />
            </div>
          </div>

          {specs.length > 0 && (
            <div className="mt-10">
              <h2 className="font-display text-lg font-semibold">Specifications</h2>
              <dl className="mt-3 space-y-2">
                {specs.map(([key, value]) => (
                  <div key={key} className="grid grid-cols-3 gap-4 rounded-xl bg-tile px-4 py-3 text-sm">
                    <dt className="text-muted">{key}</dt>
                    <dd className="col-span-2 font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {product.related.length > 0 && (
        <section className="mt-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Related</p>
          <h2 className="mb-6 mt-2 font-display text-2xl font-bold">You may also like</h2>
          <ProductGrid products={product.related} />
        </section>
      )}
    </main>
  );
}
