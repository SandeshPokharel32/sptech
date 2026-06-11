'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { useEffect, useState } from 'react';
import { API_BASE } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } }),
  );

  // Restore the session once via the httpOnly refresh cookie.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
        });
        if (cancelled) return;
        if (res.ok) {
          const data = await res.json();
          useAuthStore.getState().setAuth(data.user, data.accessToken);
          // Pull the server cart for returning users.
          const cartRes = await fetch(`${API_BASE}/cart`, {
            credentials: 'include',
            headers: { Authorization: `Bearer ${data.accessToken}` },
          });
          if (cartRes.ok) useCartStore.getState().setFromServer(await cartRes.json());
        } else {
          useAuthStore.getState().clear();
        }
      } catch {
        if (!cancelled) useAuthStore.getState().setReady();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </ThemeProvider>
  );
}
