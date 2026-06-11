'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

const options = [
  { value: 'rating', label: 'Popular First' },
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
] as const;

export function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  return (
    <select
      value={params.get('sort') ?? 'newest'}
      onChange={(e) => {
        const next = new URLSearchParams(params.toString());
        next.set('sort', e.target.value);
        next.delete('page');
        router.push(`${pathname}?${next.toString()}`);
      }}
      className="h-11 rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-accent"
      aria-label="Sort products"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
