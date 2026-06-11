const ITEMS = [
  'Free delivery over Rs. 10,000',
  'Pay securely with eSewa',
  'Official warranty on every product',
  '14 brands, one store',
  '1–3 day delivery across Nepal',
  'Genuine stock — no grey imports',
];

/** Scrolling perks ticker — pauses on hover. */
export function Ticker() {
  const row = [...ITEMS, ...ITEMS]; // duplicated for a seamless loop
  return (
    <div className="overflow-hidden border-y border-border bg-foreground py-2.5 text-background">
      <div className="animate-marquee flex w-max items-center gap-10">
        {row.map((item, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap font-mono text-xs uppercase tracking-[0.18em]">
            {item}
            <span className="text-accent" aria-hidden>
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
