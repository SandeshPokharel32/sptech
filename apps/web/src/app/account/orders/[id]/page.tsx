'use client';

import type { EsewaFormPayload, OrderDetailDto } from '@gadgethub/shared';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api';
import { submitEsewaForm } from '@/lib/esewa';
import { formatNpr } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const ready = useAuthStore((s) => s.ready);
  const [order, setOrder] = useState<OrderDetailDto | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=/account/orders/${id}`);
  }, [ready, user, router, id]);

  useEffect(() => {
    if (ready && user && id) {
      api<OrderDetailDto>(`/orders/${id}`).then(setOrder).catch(() => setNotFound(true));
    }
  }, [ready, user, id]);

  const retryPayment = async () => {
    setRetrying(true);
    try {
      const payload = await api<EsewaFormPayload>('/payments/esewa/initiate', {
        method: 'POST',
        body: { orderId: id },
      });
      submitEsewaForm(payload);
    } catch {
      setRetrying(false);
    }
  };

  if (notFound) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">Order not found</h1>
        <Link href="/account/orders">
          <Button variant="outline" className="mt-6">Back to orders</Button>
        </Link>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-10 sm:px-6">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-64 w-full" />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-muted">{new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <Badge variant={order.status === 'PAID' || order.status === 'DELIVERED' ? 'success' : 'default'}>
          {order.status}
        </Badge>
      </div>

      {order.status === 'PENDING' && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm text-amber-900">This order is awaiting payment.</p>
          <Button onClick={retryPayment} disabled={retrying} size="sm" className="bg-[#60BB46] text-white hover:bg-[#54a83d]">
            {retrying ? 'Redirecting…' : 'Pay with eSewa'}
          </Button>
        </div>
      )}

      <section className="mt-6 rounded-xl border border-border">
        <ul className="divide-y divide-border">
          {order.items.map((item) => (
            <li key={item.productId} className="flex items-center gap-4 p-4">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-tile">
                {item.image && <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                {item.slug ? (
                  <Link href={`/products/${item.slug}`} className="truncate text-sm font-medium hover:underline">
                    {item.name}
                  </Link>
                ) : (
                  <p className="truncate text-sm font-medium">{item.name}</p>
                )}
                <p className="text-xs text-muted">Qty {item.quantity}</p>
              </div>
              <span className="text-sm font-medium">{formatNpr(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1.5 border-t border-border p-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd>{formatNpr(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Delivery</dt>
            <dd>{order.deliveryCharge === 0 ? 'Free' : formatNpr(order.deliveryCharge)}</dd>
          </div>
          <div className="flex justify-between pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatNpr(order.total)}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border p-4 text-sm">
          <p className="font-semibold">Delivery address</p>
          <p className="mt-2 text-muted">
            {order.shippingName}
            <br />
            {order.shippingAddress}, {order.shippingCity}
            <br />
            {order.shippingPhone}
          </p>
        </div>
        <div className="rounded-xl border border-border p-4 text-sm">
          <p className="font-semibold">Payment</p>
          <p className="mt-2 text-muted">
            eSewa — {order.payment?.status ?? 'N/A'}
            {order.payment?.transactionCode && (
              <>
                <br />
                Ref: {order.payment.transactionCode}
              </>
            )}
          </p>
        </div>
      </section>
    </main>
  );
}
