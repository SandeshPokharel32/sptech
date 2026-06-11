'use client';

import type { CartDto, ProductSummary } from '@gadgethub/shared';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { cartCount, cartSubtotal, useCartStore } from '@/stores/cart-store';

/**
 * Cart facade: guests mutate the persisted Zustand cart; logged-in users hit
 * the server cart and mirror the response locally. (ARCHITECTURE.md §4)
 */
export function useCart() {
  const { items, open, setOpen, addLocal, updateLocal, removeLocal, clear, setFromServer } =
    useCartStore();
  const isAuthed = useAuthStore((s) => !!s.user);

  const add = async (product: ProductSummary, quantity = 1) => {
    if (isAuthed) {
      const cart = await api<CartDto>('/cart/items', {
        method: 'POST',
        body: { productId: product.id, quantity },
      });
      setFromServer(cart);
    } else {
      addLocal(product, quantity);
    }
    setOpen(true);
  };

  const update = async (productId: string, quantity: number) => {
    if (isAuthed) {
      const cart = await api<CartDto>(`/cart/items/${productId}`, {
        method: 'PATCH',
        body: { quantity },
      });
      setFromServer(cart);
    } else {
      updateLocal(productId, quantity);
    }
  };

  const remove = async (productId: string) => {
    if (isAuthed) {
      const cart = await api<CartDto>(`/cart/items/${productId}`, { method: 'DELETE' });
      setFromServer(cart);
    } else {
      removeLocal(productId);
    }
  };

  /** Merge the guest cart into the server cart right after login/registration. */
  const mergeAfterLogin = async () => {
    const guestItems = useCartStore.getState().items;
    const cart = await api<CartDto>('/cart/merge', {
      method: 'POST',
      body: { items: guestItems.map((i) => ({ productId: i.product.id, quantity: i.quantity })) },
    });
    setFromServer(cart);
  };

  return {
    items,
    open,
    setOpen,
    add,
    update,
    remove,
    clear,
    mergeAfterLogin,
    count: cartCount(items),
    subtotal: cartSubtotal(items),
  };
}
