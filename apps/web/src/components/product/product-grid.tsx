import type { ProductSummary } from '@gadgethub/shared';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductCard } from './product-card';

export function ProductGrid({ products }: { products: ProductSummary[] }) {
  if (!products.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-20 text-center">
        <p className="font-display text-lg font-semibold">No products found</p>
        <p className="mt-1 text-sm text-muted">Try adjusting your filters or search query.</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-2 px-1 pt-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
