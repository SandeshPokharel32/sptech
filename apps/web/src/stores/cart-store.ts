import type { CartDto, ProductSummary } from '@gadgethub/shared';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartLine {
  product: ProductSummary;
  quantity: number;
}

interface CartState {
  items: CartLine[];
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Local (guest) mutations — server sync happens in useCart. */
  addLocal: (product: ProductSummary, quantity: number) => void;
  updateLocal: (productId: string, quantity: number) => void;
  removeLocal: (productId: string) => void;
  clear: () => void;
  /** Replace state from the server cart (after login/merge or server mutation). */
  setFromServer: (cart: CartDto) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      setOpen: (open) => set({ open }),
      addLocal: (product, quantity) =>
        set((state) => {
          const existing = state.items.find((i) => i.product.id === product.id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.product.id === product.id
                  ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock, 99) }
                  : i,
              ),
            };
          }
          return { items: [...state.items, { product, quantity: Math.min(quantity, product.stock, 99) }] };
        }),
      updateLocal: (productId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.product.id !== productId)
              : state.items.map((i) =>
                  i.product.id === productId
                    ? { ...i, quantity: Math.min(quantity, i.product.stock, 99) }
                    : i,
                ),
        })),
      removeLocal: (productId) =>
        set((state) => ({ items: state.items.filter((i) => i.product.id !== productId) })),
      clear: () => set({ items: [] }),
      setFromServer: (cart) =>
        set({ items: cart.items.map((i) => ({ product: i.product, quantity: i.quantity })) }),
    }),
    { name: 'gadgethub-cart', partialize: (s) => ({ items: s.items }) },
  ),
);

export const cartCount = (items: CartLine[]) => items.reduce((sum, i) => sum + i.quantity, 0);
export const cartSubtotal = (items: CartLine[]) =>
  items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
