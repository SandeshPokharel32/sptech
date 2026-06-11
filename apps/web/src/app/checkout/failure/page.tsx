'use client';

import type { EsewaFormPayload } from '@gadgethub/shared';
import { XCircle } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { submitEsewaForm } from '@/lib/esewa';

function FailureContent() {
  const orderId = useSearchParams().get('order');
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const retry = async () => {
    if (!orderId) return;
    setRetrying(true);
    setError(null);
    try {
      const payload = await api<EsewaFormPayload>('/payments/esewa/initiate', {
        method: 'POST',
        body: { orderId },
      });
      submitEsewaForm(payload);
    } catch {
      setError('Could not restart the payment. Please try again from your orders page.');
      setRetrying(false);
    }
  };

  return (
    <main className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
      <XCircle className="mx-auto h-14 w-14 text-red-500" />
      <h1 className="mt-4 font-display text-3xl font-bold">Payment not completed</h1>
      <p className="mt-2 text-muted">
        Your payment was cancelled or didn&apos;t go through. No money was deducted — your order is
        saved and you can retry anytime.
      </p>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <div className="mt-8 flex justify-center gap-3">
        {orderId && (
          <Button onClick={retry} disabled={retrying} className="bg-[#60BB46] text-white hover:bg-[#54a83d]">
            {retrying ? 'Redirecting…' : 'Retry with eSewa'}
          </Button>
        )}
        <Link href="/account/orders">
          <Button variant="outline">My orders</Button>
        </Link>
      </div>
    </main>
  );
}

export default function CheckoutFailurePage() {
  return (
    <Suspense fallback={null}>
      <FailureContent />
    </Suspense>
  );
}
