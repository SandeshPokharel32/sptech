'use client';

import { Heart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { useWishlistStore } from '@/stores/wishlist-store';

export function WishlistButton({ productId, className }: { productId: string; className?: string }) {
  const saved = useWishlistStore((s) => s.ids.includes(productId));
  const toggle = useWishlistStore((s) => s.toggle);
  // Avoid hydration mismatch from the persisted store.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const active = mounted && saved;

  return (
    <button
      type="button"
      aria-label={active ? 'Remove from wishlist' : 'Add to wishlist'}
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(productId);
      }}
      className={cn(
        'flex h-9 w-9 items-center justify-center rounded-full transition-colors',
        active ? 'text-pink' : 'text-muted hover:text-pink',
        className,
      )}
    >
      <Heart className={cn('h-5 w-5 transition-transform active:scale-90', active && 'fill-pink')} />
    </button>
  );
}
