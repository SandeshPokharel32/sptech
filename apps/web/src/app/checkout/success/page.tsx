'use client';

import type { OrderDetailDto } from '@gadgethub/shared';
import { CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api';
import { formatNpr } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';

function SuccessContent() {
  const orderId = useSearchParams().get('order');
  const ready = useAuthStore((s) => s.ready);
  const [order, setOrder] = useState<OrderDetailDto | null>(null);
  const [failed, setFailed] = useState(false);

  // The guest cart was already consumed; make sure local state agrees.
  useEffect(() => {
    useCartStore.getState().clear();
  }, []);

  useEffect(() => {
    if (!ready || !orderId) return;
    api<OrderDetailDto>(`/orders/${orderId}`)
      .then(setOrder)
      .catch(() => setFailed(true));
  }, [ready, orderId]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <CheckCircle2 className="mx-auto h-14 w-14 text-green-500" />
      <h1 className="mt-4 font-display text-3xl font-bold">Payment successful!</h1>
      <p className="mt-2 text-muted">
        Thank you — your order is confirmed and will be on its way soon.
      </p>

      {order ? (
        <div className="mt-8 rounded-xl border border-border p-6 text-left">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-display font-semibold">Order {order.orderNumber}</p>
            <p className="text-sm text-muted">{new Date(order.createdAt).toLocaleString()}</p>
          </div>
          <ul className="mt-4 divide-y divide-border text-sm">
            {order.items.map((item) => (
              <li key={item.productId} className="flex justify-between py-2">
                <span>
                  {item.name} <span className="text-muted">× {item.quantity}</span>
                </span>
                <span className="font-medium">{formatNpr(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-border pt-3 font-semibold">
            <span>Total paid</span>
            <span>{formatNpr(order.total)}</span>
          </div>
          {order.payment?.transactionCode && (
            <p className="mt-2 text-xs text-muted">eSewa ref: {order.payment.transactionCode}</p>
          )}
        </div>
      ) : failed ? null : (
        <Skeleton className="mt-8 h-48 w-full" />
      )}

      <div className="mt-8 flex justify-center gap-3">
        <Link href="/account/orders">
          <Button variant="outline">View my orders</Button>
        </Link>
        <Link href="/products">
          <Button>Continue shopping</Button>
        </Link>
      </div>
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={null}>
      <SuccessContent />
    </Suspense>
  );
}
