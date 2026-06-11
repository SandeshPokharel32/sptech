import { cn, formatNpr } from '@/lib/utils';

export function Price({
  price,
  compareAt,
  className,
  size = 'md',
}: {
  price: number;
  compareAt?: number | null;
  className?: string;
  size?: 'md' | 'lg';
}) {
  return (
    <div className={cn('flex items-baseline gap-2', className)}>
      <span className={cn('font-semibold', size === 'lg' ? 'text-2xl' : 'text-base')}>
        {formatNpr(price)}
      </span>
      {compareAt && compareAt > price ? (
        <span className="text-sm text-muted line-through">{formatNpr(compareAt)}</span>
      ) : null}
    </div>
  );
}

export function discountPercent(price: number, compareAt?: number | null): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}
