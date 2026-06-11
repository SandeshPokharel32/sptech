'use client';

import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { useCart } from '@/hooks/use-cart';
import { formatNpr } from '@/lib/utils';
import { CartLine } from './cart-line';

export function CartSheet() {
  const { items, open, setOpen, subtotal, count } = useCart();

  return (
    <Sheet open={open} onClose={() => setOpen(false)} title={`Cart (${count})`}>
      {items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
          <ShoppingBag className="h-10 w-10 text-muted" />
          <p className="font-display font-semibold">Your cart is empty</p>
          <p className="text-sm text-muted">Find something you love in the store.</p>
          <Button onClick={() => setOpen(false)} variant="outline" className="mt-2">
            Continue shopping
          </Button>
        </div>
      ) : (
        <div className="flex h-full flex-col">
          <div className="flex-1 divide-y divide-border overflow-y-auto px-5">
            {items.map((line) => (
              <CartLine key={line.product.id} line={line} />
            ))}
          </div>
          <div className="border-t border-border p-5">
            <div className="mb-1 flex items-center justify-between text-sm text-muted">
              <span>Subtotal</span>
              <span className="font-semibold text-foreground">{formatNpr(subtotal)}</span>
            </div>
            <p className="mb-4 text-xs text-muted">Delivery calculated at checkout.</p>
            <div className="grid gap-2">
              <Link href="/checkout" onClick={() => setOpen(false)}>
                <Button size="lg" className="w-full">
                  Checkout
                </Button>
              </Link>
              <Link href="/cart" onClick={() => setOpen(false)}>
                <Button variant="outline" size="lg" className="w-full">
                  View cart
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </Sheet>
  );
}
