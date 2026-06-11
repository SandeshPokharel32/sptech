/** Per-brand gradient identities (monogram tiles — swap in real logos later). */
export const BRAND_STYLES: Record<string, string> = {
  apple: 'from-zinc-600 to-zinc-900',
  samsung: 'from-blue-600 to-indigo-900',
  sony: 'from-slate-600 to-slate-900',
  dell: 'from-sky-600 to-blue-900',
  lenovo: 'from-red-500 to-rose-900',
  hp: 'from-cyan-600 to-sky-900',
  asus: 'from-indigo-500 to-violet-900',
  acer: 'from-emerald-500 to-teal-900',
  msi: 'from-red-600 to-zinc-900',
  xiaomi: 'from-orange-500 to-amber-700',
  jbl: 'from-orange-600 to-red-800',
  logitech: 'from-teal-500 to-cyan-800',
  garmin: 'from-emerald-500 to-green-900',
  anker: 'from-cyan-600 to-blue-800',
};

export const brandGradient = (slug: string) => BRAND_STYLES[slug] ?? 'from-gray-500 to-gray-800';
