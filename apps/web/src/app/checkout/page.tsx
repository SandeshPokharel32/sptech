'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { CheckoutInput, EsewaFormPayload, OrderDetailDto } from '@gadgethub/shared';
import { checkoutSchema, DELIVERY_CHARGE, FREE_DELIVERY_THRESHOLD } from '@gadgethub/shared';
import { Lock } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/hooks/use-cart';
import { api, ApiError } from '@/lib/api';
import { submitEsewaForm } from '@/lib/esewa';
import { formatNpr } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clear } = useCart();
  const user = useAuthStore((s) => s.user);
  const ready = useAuthStore((s) => s.ready);
  const [serverError, setServerError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);

  const deliveryCharge = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;

  useEffect(() => {
    if (ready && !user) router.replace('/login?next=/checkout');
  }, [ready, user, router]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { shippingName: user?.name ?? '' },
  });

  const onSubmit = async (values: CheckoutInput) => {
    setServerError(null);
    try {
      const order = await api<OrderDetailDto>('/orders', { method: 'POST', body: values });
      clear(); // server cart was consumed by the order
      const payload = await api<EsewaFormPayload>('/payments/esewa/initiate', {
        method: 'POST',
        body: { orderId: order.id },
      });
      setRedirecting(true);
      submitEsewaForm(payload);
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    }
  };

  if (!ready || !user) {
    return <main className="mx-auto max-w-3xl px-4 py-20 text-center text-muted">Loading…</main>;
  }

  if (items.length === 0 && !redirecting) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">Nothing to check out</h1>
        <p className="mt-2 text-muted">Your cart is empty.</p>
        <Link href="/products">
          <Button className="mt-6">Browse products</Button>
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-2xl font-bold">Checkout</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-5">
        {/* Shipping form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 lg:col-span-3" noValidate>
          <h2 className="font-display text-lg font-semibold">Delivery details</h2>

          <Field label="Full name" error={errors.shippingName?.message}>
            <Input autoComplete="name" {...register('shippingName')} />
          </Field>
          <Field label="Mobile number" error={errors.shippingPhone?.message}>
            <Input inputMode="numeric" placeholder="98XXXXXXXX" autoComplete="tel" {...register('shippingPhone')} />
          </Field>
          <Field label="Address" error={errors.shippingAddress?.message}>
            <Input placeholder="Street, tole, landmark" autoComplete="street-address" {...register('shippingAddress')} />
          </Field>
          <Field label="City" error={errors.shippingCity?.message}>
            <Input placeholder="Kathmandu" autoComplete="address-level2" {...register('shippingCity')} />
          </Field>

          {serverError && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {serverError}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full bg-[#60BB46] text-white hover:bg-[#54a83d] sm:w-auto sm:px-10"
            disabled={isSubmitting || redirecting}
          >
            <Lock className="h-4 w-4" />
            {redirecting ? 'Redirecting to eSewa…' : `Pay ${formatNpr(subtotal + deliveryCharge)} with eSewa`}
          </Button>
          <p className="text-xs text-muted">
            You&apos;ll be redirected to eSewa to complete payment securely. We never see your eSewa credentials.
          </p>
        </form>

        {/* Order summary */}
        <aside className="h-fit rounded-2xl bg-tile p-6 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold">Order summary</h2>
          <ul className="mt-4 space-y-3">
            {items.map((line) => (
              <li key={line.product.id} className="flex items-center gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-tile">
                  <Image src={line.product.images[0] ?? ''} alt="" fill sizes="48px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{line.product.name}</p>
                  <p className="text-xs text-muted">Qty {line.quantity}</p>
                </div>
                <span className="text-sm font-medium">{formatNpr(line.product.price * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd>{formatNpr(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Delivery</dt>
              <dd>{deliveryCharge === 0 ? 'Free' : formatNpr(deliveryCharge)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd>{formatNpr(subtotal + deliveryCharge)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </main>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}
