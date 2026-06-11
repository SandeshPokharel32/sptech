import type { PaginationMeta } from '@gadgethub/shared';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Pagination({
  meta,
  searchParams,
}: {
  meta: PaginationMeta;
  searchParams: Record<string, string>;
}) {
  if (meta.pages <= 1) return null;

  const href = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(page));
    return `/products?${params.toString()}`;
  };

  const pages = Array.from({ length: meta.pages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === meta.pages || Math.abs(p - meta.page) <= 1,
  );

  return (
    <nav className="mt-8 flex items-center justify-center gap-1" aria-label="Pagination">
      <PageLink href={href(meta.page - 1)} disabled={meta.page <= 1} aria-label="Previous page">
        <ChevronLeft className="h-4 w-4" />
      </PageLink>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center">
          {i > 0 && pages[i - 1] !== p - 1 && <span className="px-1 text-muted">…</span>}
          <PageLink href={href(p)} active={p === meta.page}>
            {p}
          </PageLink>
        </span>
      ))}
      <PageLink href={href(meta.page + 1)} disabled={meta.page >= meta.pages} aria-label="Next page">
        <ChevronRight className="h-4 w-4" />
      </PageLink>
    </nav>
  );
}

function PageLink({
  href,
  disabled,
  active,
  children,
  ...props
}: {
  href: string;
  disabled?: boolean;
  active?: boolean;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLElement>) {
  const className = cn(
    'flex h-10 min-w-10 items-center justify-center rounded-xl border px-2.5 text-sm font-medium transition-colors',
    active
      ? 'border-accent bg-accent text-accent-foreground'
      : 'border-border text-foreground hover:border-accent hover:text-accent',
    disabled && 'pointer-events-none opacity-40',
  );
  if (disabled) {
    return (
      <span className={className} {...props}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} className={className} {...props}>
      {children}
    </Link>
  );
}
