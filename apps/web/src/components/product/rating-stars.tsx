import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export function RatingStars({ rating, className }: { rating: number; className?: string }) {
  return (
    <div className={cn('flex items-center gap-1', className)} aria-label={`Rated ${rating} out of 5`}>
      <div className="flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={cn(
              'h-3.5 w-3.5',
              i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-border',
            )}
          />
        ))}
      </div>
      <span className="text-xs text-muted">{rating.toFixed(1)}</span>
    </div>
  );
}
