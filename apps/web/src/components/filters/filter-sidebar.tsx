'use client';

import type { ProductFacets } from '@gadgethub/shared';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet } from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

/** URL is the single source of truth for filter state (ARCHITECTURE.md §4). */
function useFilterNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const setParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
    }
    next.delete('page'); // any filter change resets pagination
    router.push(`${pathname}?${next.toString()}`);
  };

  return { params, setParams, pathname, router };
}

/** Collapsible filter group with a chevron header. */
function Section({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border pb-5">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-1 text-left"
        aria-expanded={open}
      >
        <span className="font-display text-base font-semibold">{title}</span>
        <ChevronDown
          className={cn('h-4 w-4 text-muted transition-transform duration-200', open && 'rotate-180')}
        />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

function CheckRow({
  checked,
  onChange,
  label,
  count,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  count?: number;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg py-1 text-sm hover:text-accent">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-[18px] w-[18px] rounded-md border-border accent-[#2563EB]"
      />
      <span className={cn('flex-1', checked && 'font-medium')}>{label}</span>
      {count !== undefined && <span className="text-xs text-muted">{count}</span>}
    </label>
  );
}

/** Dual-thumb price slider + min/max inputs; applies to the URL on release. */
function PriceRange({ bounds }: { bounds: { min: number; max: number } }) {
  const { params, setParams } = useFilterNavigation();
  const lo = Math.floor(bounds.min);
  const hi = Math.ceil(bounds.max);
  const [minV, setMinV] = useState(Number(params.get('minPrice') ?? lo));
  const [maxV, setMaxV] = useState(Number(params.get('maxPrice') ?? hi));

  useEffect(() => {
    setMinV(Number(params.get('minPrice') ?? lo));
    setMaxV(Number(params.get('maxPrice') ?? hi));
  }, [params, lo, hi]);

  if (hi <= lo) return null;

  const apply = (nextMin = minV, nextMax = maxV) =>
    setParams({
      minPrice: nextMin > lo ? String(nextMin) : null,
      maxPrice: nextMax < hi ? String(nextMax) : null,
    });

  const pct = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const step = Math.max(1, Math.round((hi - lo) / 200));

  return (
    <div>
      <div className="flex items-center gap-2">
        <Input
          type="number"
          value={minV}
          min={lo}
          max={maxV}
          onChange={(e) => setMinV(Number(e.target.value))}
          onBlur={() => apply()}
          onKeyDown={(e) => e.key === 'Enter' && apply()}
          aria-label="Minimum price"
          className="h-9 text-sm"
        />
        <span className="text-muted">–</span>
        <Input
          type="number"
          value={maxV}
          min={minV}
          max={hi}
          onChange={(e) => setMaxV(Number(e.target.value))}
          onBlur={() => apply()}
          onKeyDown={(e) => e.key === 'Enter' && apply()}
          aria-label="Maximum price"
          className="h-9 text-sm"
        />
      </div>

      <div className="mt-4 px-1">
        <div className="relative h-1 rounded-full bg-border">
          <div
            className="absolute h-1 rounded-full bg-accent"
            style={{ left: `${pct(minV)}%`, right: `${100 - pct(maxV)}%` }}
          />
          <div className="range-slider absolute -top-2 left-0 right-0">
            <input
              type="range"
              min={lo}
              max={hi}
              step={step}
              value={minV}
              onChange={(e) => setMinV(Math.min(Number(e.target.value), maxV - step))}
              onPointerUp={() => apply()}
              onKeyUp={(e) => e.key.startsWith('Arrow') && apply()}
              aria-label="Minimum price slider"
            />
            <input
              type="range"
              min={lo}
              max={hi}
              step={step}
              value={maxV}
              onChange={(e) => setMaxV(Math.max(Number(e.target.value), minV + step))}
              onPointerUp={() => apply()}
              onKeyUp={(e) => e.key.startsWith('Arrow') && apply()}
              aria-label="Maximum price slider"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterControls({ facets, total }: { facets: ProductFacets; total: number }) {
  const { params, setParams, pathname, router } = useFilterNavigation();
  const activeCategory = params.get('category');
  const activeBrands = (params.get('brand') ?? '').split(',').filter(Boolean);
  const activeSpecs = (params.get('spec') ?? '').split(',').filter(Boolean);

  const toggleBrand = (slug: string) => {
    const next = activeBrands.includes(slug)
      ? activeBrands.filter((b) => b !== slug)
      : [...activeBrands, slug];
    setParams({ brand: next.length ? next.join(',') : null });
  };

  const toggleSpec = (key: string, value: string) => {
    const pair = `${key}:${value}`;
    const next = activeSpecs.includes(pair)
      ? activeSpecs.filter((s) => s !== pair)
      : [...activeSpecs, pair];
    setParams({ spec: next.length ? next.join(',') : null });
  };

  const clearAll = () => {
    const q = params.get('q');
    router.push(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-5">
        <Section title="Category">
          <div className="space-y-0.5">
            <CheckRow checked={!activeCategory} onChange={() => setParams({ category: null })} label="All" />
            {facets.categories.map((c) => (
              <CheckRow
                key={c.slug}
                checked={activeCategory === c.slug}
                onChange={() => setParams({ category: activeCategory === c.slug ? null : c.slug })}
                label={c.name}
                count={c.count}
              />
            ))}
          </div>
        </Section>

        <Section title="Price Range">
          <PriceRange bounds={facets.price} />
        </Section>

        <Section title="Brand">
          <div className="space-y-0.5">
            {facets.brands.map((b) => (
              <CheckRow
                key={b.slug}
                checked={activeBrands.includes(b.slug)}
                onChange={() => toggleBrand(b.slug)}
                label={b.name}
                count={b.count}
              />
            ))}
          </div>
        </Section>

        {/* Spec facets (Type, Processor, RAM, ...) — Micro Center-style attribute filters */}
        {Object.entries(facets.specs ?? {}).map(([key, values]) => (
          <Section key={key} title={key} defaultOpen={key === 'Type'}>
            <div className="space-y-0.5">
              {values.map((v) => (
                <CheckRow
                  key={v.value}
                  checked={activeSpecs.includes(`${key}:${v.value}`)}
                  onChange={() => toggleSpec(key, v.value)}
                  label={v.value}
                  count={v.count}
                />
              ))}
            </div>
          </Section>
        ))}

        <div className="flex items-center justify-between py-1">
          <span className="font-display text-base font-semibold">Only in Stock</span>
          <Switch
            checked={params.get('inStock') === 'true'}
            onChange={(checked) => setParams({ inStock: checked ? 'true' : null })}
            label="Only show in-stock products"
          />
        </div>
      </div>

      <div className="sticky bottom-0 mt-6 flex gap-2 bg-background pb-1 pt-2">
        <Button
          className="flex-1"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          {total.toLocaleString()} items
        </Button>
        <Button variant="outline" onClick={clearAll}>
          Clear
        </Button>
      </div>
    </div>
  );
}

export function FilterSidebar({ facets, total }: { facets: ProductFacets; total: number }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <FilterControls facets={facets} total={total} />
      </aside>
      {/* Mobile: bottom sheet */}
      <div className="lg:hidden">
        <Button variant="outline" size="sm" onClick={() => setMobileOpen(true)}>
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </Button>
        <Sheet open={mobileOpen} onClose={() => setMobileOpen(false)} title="Filters" side="bottom">
          <div className="p-5">
            <FilterControls facets={facets} total={total} />
          </div>
        </Sheet>
      </div>
    </>
  );
}
