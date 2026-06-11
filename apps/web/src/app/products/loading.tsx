import { ProductGridSkeleton } from '@/components/product/product-grid';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProductsLoading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-9 w-40" />
      </div>
      <div className="flex gap-8">
        <div className="hidden w-60 shrink-0 space-y-4 lg:block">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
        <div className="flex-1">
          <ProductGridSkeleton count={12} />
        </div>
      </div>
    </main>
  );
}
