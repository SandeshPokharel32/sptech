'use client';

import { Minus, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/use-cart';
import type { CartLine as CartLineType } from '@/stores/cart-store';
import { formatNpr } from '@/lib/utils';

export function CartLine({ line }: { line: CartLineType }) {
  const { update, remove } = useCart();
  const { product, quantity } = line;

  return (
    <div className="flex gap-4 py-4">
      <Link href={`/products/${product.slug}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-tile">
        <Image src={product.images[0] ?? ''} alt={product.name} fill sizes="80px" className="object-cover" />
      </Link>
      <div className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/products/${product.slug}`} className="line-clamp-2 text-sm font-medium hover:underline">
            {product.name}
          </Link>
          <button
            onClick={() => remove(product.id)}
            className="text-muted transition-colors hover:text-red-600"
            aria-label={`Remove ${product.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <span className="mt-0.5 text-xs text-muted">{product.brand.name}</span>
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center rounded-xl bg-tile">
            <Button variant="ghost" size="sm" className="h-7 px-2" aria-label="Decrease quantity"
              onClick={() => update(product.id, quantity - 1)}>
              <Minus className="h-3 w-3" />
            </Button>
            <span className="w-8 text-center text-sm tabular-nums">{quantity}</span>
            <Button variant="ghost" size="sm" className="h-7 px-2" aria-label="Increase quantity"
              disabled={quantity >= Math.min(product.stock, 99)}
              onClick={() => update(product.id, quantity + 1)}>
              <Plus className="h-3 w-3" />
            </Button>
          </div>
          <span className="text-sm font-semibold">{formatNpr(product.price * quantity)}</span>
        </div>
      </div>
    </div>
  );
}
