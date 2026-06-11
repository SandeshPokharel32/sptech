'use client';

import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { CartLine } from '@/components/cart/cart-line';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/use-cart';
import { formatNpr } from '@/lib/utils';

export default function CartPage() {
  const { items, subtotal, count } = useCart();

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-2xl font-bold">Your cart</h1>

      {items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-20 text-center">
          <ShoppingBag className="h-10 w-10 text-muted" />
          <p className="font-display font-semibold">Your cart is empty</p>
          <Link href="/products">
            <Button className="mt-2">Browse products</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <div className="divide-y divide-border lg:col-span-2">
            {items.map((line) => (
              <CartLine key={line.product.id} line={line} />
            ))}
          </div>
          <aside className="h-fit rounded-2xl bg-tile p-6">
            <h2 className="font-display text-lg font-semibold">Order summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Items ({count})</dt>
                <dd className="font-medium">{formatNpr(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Delivery</dt>
                <dd className="text-muted">Calculated at checkout</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base">
                <dt className="font-semibold">Total</dt>
                <dd className="font-semibold">{formatNpr(subtotal)}</dd>
              </div>
            </dl>
            <Link href="/checkout">
              <Button size="lg" className="mt-5 w-full">
                Checkout with eSewa
              </Button>
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
