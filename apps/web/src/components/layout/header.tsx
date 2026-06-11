'use client';

import { LogOut, Package, Search, ShoppingCart, User } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { CartSheet } from '@/components/cart/cart-sheet';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/use-cart';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';

function SearchBox() {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');

  return (
    <form
      className="relative w-full max-w-md"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/products?q=${encodeURIComponent(q.trim())}` : '/products');
      }}
    >
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search gadgets..."
        className="h-10 w-full rounded-xl border border-border bg-tile/60 pl-9 pr-3 text-sm placeholder:text-muted focus-visible:bg-background focus-visible:outline-2 focus-visible:outline-accent"
        aria-label="Search products"
      />
    </form>
  );
}

export function Header() {
  const { count, setOpen } = useCart();
  const user = useAuthStore((s) => s.user);
  const clear = useAuthStore((s) => s.clear);
  const clearCart = useCart().clear;

  const logout = async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch {
      // best-effort
    }
    clear();
    clearCart();
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Link href="/" className="font-display text-xl font-bold tracking-tight">
            Gadget<span className="text-accent">Hub</span>
          </Link>
          <div className="ml-auto flex flex-1 items-center justify-end gap-2">
            <div className="hidden flex-1 justify-center sm:flex">
              <Suspense fallback={null}>
                <SearchBox />
              </Suspense>
            </div>
            <ThemeToggle />
            {user ? (
              <div className="flex items-center gap-1">
                <span className="hidden max-w-28 truncate text-sm font-medium lg:inline" title={user.name}>
                  {user.name.split(' ')[0]}
                </span>
                <Link href="/account/orders">
                  <Button variant="ghost" size="icon" aria-label="My orders">
                    <Package className="h-5 w-5" />
                  </Button>
                </Link>
                <Button variant="ghost" size="icon" onClick={logout} aria-label="Log out">
                  <LogOut className="h-5 w-5" />
                </Button>
              </div>
            ) : (
              <Link href="/login">
                <Button variant="ghost" size="icon" aria-label="Log in">
                  <User className="h-5 w-5" />
                </Button>
              </Link>
            )}
            <Button variant="ghost" size="icon" className="relative" onClick={() => setOpen(true)} aria-label={`Open cart (${count} items)`}>
              <ShoppingCart className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold text-accent-foreground">
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </Button>
          </div>
        </div>
        <div className="border-t border-border px-4 py-2 sm:hidden">
          <Suspense fallback={null}>
            <SearchBox />
          </Suspense>
        </div>
        {/* Category nav — laptop-first taxonomy (ARCHITECTURE.md §11) */}
        <nav
          className="hidden items-center gap-1 overflow-x-auto border-t border-border px-4 py-1.5 text-sm md:flex lg:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Categories"
        >
          {[
            { label: 'All Laptops', href: '/products?category=laptops' },
            { label: 'Gaming', href: '/products?category=laptops&spec=Type:Gaming' },
            { label: 'Ultrabooks', href: '/products?category=laptops&spec=Type:Ultrabook' },
            { label: '2-in-1', href: '/products?category=laptops&spec=Type:2-in-1' },
            { label: 'Workstations', href: '/products?category=laptops&spec=Type:Workstation' },
            { label: 'Apple', href: '/brands/apple' },
            { label: 'All Brands', href: '/brands' },
            { label: 'Accessories', href: '/products?category=accessories' },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="whitespace-nowrap rounded-lg px-3 py-1.5 font-medium text-muted transition-colors hover:bg-tile hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/products?deals=true"
            className="ml-auto whitespace-nowrap rounded-lg px-3 py-1.5 font-semibold text-pink transition-colors hover:bg-pink/10"
          >
            Top Deals
          </Link>
        </nav>
      </header>
      <CartSheet />
    </>
  );
}
