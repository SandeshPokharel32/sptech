import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-tile/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <p className="font-display text-lg font-bold">
            Gadget<span className="text-accent">Hub</span>
          </p>
          <p className="mt-2 max-w-xs text-sm text-muted">
            Genuine gadgets delivered across Nepal. Pay securely with eSewa.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Shop</p>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link href="/products" className="hover:text-foreground">All products</Link></li>
            <li><Link href="/products?sort=newest" className="hover:text-foreground">New arrivals</Link></li>
            <li><Link href="/products?sort=rating" className="hover:text-foreground">Top rated</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Account</p>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link href="/login" className="hover:text-foreground">Log in</Link></li>
            <li><Link href="/register" className="hover:text-foreground">Create account</Link></li>
            <li><Link href="/cart" className="hover:text-foreground">Cart</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Payment</p>
          <p className="mt-3 text-sm text-muted">
            eSewa — Nepal&apos;s most trusted digital wallet.
          </p>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted">
        © {new Date().getFullYear()} GadgetHub. Demo store.
      </div>
    </footer>
  );
}
