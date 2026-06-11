/** Editorial numbered section header — "01 / Hot Deals". */
export function SectionHeader({ index, title, sub }: { index: string; title: string; sub?: string }) {
  return (
    <div data-reveal className="mb-7 flex items-baseline gap-4">
      <span className="font-mono text-sm font-medium text-accent">{index}</span>
      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
    </div>
  );
}
