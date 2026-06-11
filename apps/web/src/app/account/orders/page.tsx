'use client';

import type { OrderSummaryDto } from '@gadgethub/shared';
import { Package } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api';
import { formatNpr } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';

const statusVariant = (status: OrderSummaryDto['status']) =>
  status === 'PAID' || status === 'DELIVERED'
    ? 'success'
    : status === 'CANCELLED'
      ? 'warning'
      : 'default';

export default function OrdersPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const ready = useAuthStore((s) => s.ready);
  const [orders, setOrders] = useState<OrderSummaryDto[] | null>(null);

  useEffect(() => {
    if (ready && !user) router.replace('/login?next=/account/orders');
  }, [ready, user, router]);

  useEffect(() => {
    if (ready && user) {
      api<OrderSummaryDto[]>('/orders').then(setOrders).catch(() => setOrders([]));
    }
  }, [ready, user]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-2xl font-bold">My orders</h1>

      {orders === null ? (
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-20 text-center">
          <Package className="h-10 w-10 text-muted" />
          <p className="font-display font-semibold">No orders yet</p>
          <Link href="/products">
            <Button className="mt-2">Start shopping</Button>
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/account/orders/${order.id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4 transition-colors hover:border-accent"
              >
                <div>
                  <p className="font-medium">{order.orderNumber}</p>
                  <p className="text-xs text-muted">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={statusVariant(order.status)}>{order.status}</Badge>
                  <span className="font-semibold">{formatNpr(order.total)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
