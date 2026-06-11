'use client';

import type { ProductSummary } from '@gadgethub/shared';
import { ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { Button, ButtonProps } from '@/components/ui/button';
import { useCart } from '@/hooks/use-cart';

export function AddToCartButton({
  product,
  quantity = 1,
  children,
  ...props
}: { product: ProductSummary; quantity?: number } & ButtonProps) {
  const { add } = useCart();
  const [busy, setBusy] = useState(false);
  const outOfStock = product.stock < 1;

  return (
    <Button
      disabled={outOfStock || busy}
      onClick={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          await add(product, quantity);
        } finally {
          setBusy(false);
        }
      }}
      {...props}
    >
      <ShoppingCart className="h-4 w-4" />
      {children ?? (outOfStock ? 'Out of stock' : 'Add to cart')}
    </Button>
  );
}
