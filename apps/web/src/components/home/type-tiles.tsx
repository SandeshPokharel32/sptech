import type { SpecFacetValue } from '@gadgethub/shared';
import { Briefcase, Coffee, Feather, Gamepad2, TabletSmartphone } from 'lucide-react';
import Link from 'next/link';

const TYPE_META: Record<string, { icon: typeof Gamepad2; blurb: string }> = {
  Gaming: { icon: Gamepad2, blurb: 'High-refresh panels, RTX power' },
  Ultrabook: { icon: Feather, blurb: 'Thin, light, all-day battery' },
  '2-in-1': { icon: TabletSmartphone, blurb: 'Laptop one minute, tablet the next' },
  Workstation: { icon: Briefcase, blurb: 'Pro-grade silicon for heavy work' },
  Everyday: { icon: Coffee, blurb: 'Dependable value for daily life' },
};

/** Laptop-type tiles with live counts from the spec facets. */
export function TypeTiles({ types }: { types: SpecFacetValue[] }) {
  const tiles = types.filter((t) => TYPE_META[t.value]);
  if (!tiles.length) return null;

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
      {tiles.map((t) => {
        const meta = TYPE_META[t.value];
        return (
          <Link
            key={t.value}
            data-reveal
            href={`/products?category=laptops&spec=Type:${encodeURIComponent(t.value)}`}
            className="group rounded-2xl bg-tile p-5 transition-all duration-300 hover:-translate-y-1 hover:bg-accent hover:shadow-lg"
          >
            <meta.icon className="h-7 w-7 text-accent transition-colors group-hover:text-accent-foreground" />
            <p className="mt-4 font-display text-lg font-bold transition-colors group-hover:text-accent-foreground">
              {t.value}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted transition-colors group-hover:text-accent-foreground/80">
              {meta.blurb}
            </p>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-wider text-muted transition-colors group-hover:text-accent-foreground/80">
              {t.count} models
            </p>
          </Link>
        );
      })}
    </div>
  );
}
