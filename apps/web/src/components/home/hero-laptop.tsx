'use client';

import type { ProductSummary } from '@gadgethub/shared';
import { gsap } from 'gsap';
import { ArrowRight, Flame } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { formatNpr } from '@/lib/utils';

const ROTATING_WORDS = ['gaming.', 'creating.', 'studying.', 'everything.'];
const WORD_MS = 2600;

/** Editorial laptop-first hero: rotating headline + spotlight with floating spec chips. */
export function HeroLaptop({
  spotlight,
  laptopCount,
  brandCount,
}: {
  spotlight: ProductSummary | null;
  laptopCount: number;
  brandCount: number;
}) {
  const [wordIndex, setWordIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);

  // Rotate the headline word.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setWordIndex((i) => (i + 1) % ROTATING_WORDS.length), WORD_MS);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!wordRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(wordRef.current, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' });
  }, [wordIndex]);

  // Entrance + floating spec chips.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-hero-item]',
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.09, ease: 'power3.out' },
      );
      gsap.to('[data-spec-chip]', {
        y: -10,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        stagger: 0.35,
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative overflow-hidden">
      <div className="bg-dotgrid pointer-events-none absolute inset-0" aria-hidden />
      <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-accent/10 blur-3xl" aria-hidden />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
        {/* Copy */}
        <div className="lg:col-span-7">
          <p data-hero-item className="font-mono text-xs font-medium uppercase tracking-[0.25em] text-accent">
            Laptop-first store · {brandCount} brands · {laptopCount}+ machines
          </p>
          <h1
            data-hero-item
            className="mt-5 font-display text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl xl:text-7xl"
          >
            The right laptop
            <br />
            for{' '}
            <span ref={wordRef} className="inline-block text-accent">
              {ROTATING_WORDS[wordIndex]}
            </span>
          </h1>
          <p data-hero-item className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
            Every major brand, honestly specced, officially warrantied — delivered across Nepal
            and paid with eSewa.
          </p>
          <div data-hero-item className="mt-8 flex flex-wrap gap-3">
            <Link href="/products?category=laptops">
              <Button size="lg" className="px-7">
                Shop laptops <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/products?deals=true">
              <Button size="lg" variant="outline" className="bg-background/80">
                <Flame className="h-4 w-4 text-pink" /> Top deals
              </Button>
            </Link>
          </div>
        </div>

        {/* Spotlight */}
        {spotlight && (
          <div data-hero-item className="relative lg:col-span-5">
            <Link href={`/products/${spotlight.slug}`} className="group block">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-tile shadow-[0_32px_80px_-28px_rgba(37,99,235,0.35)]">
                <Image
                  src={spotlight.images[0] ?? ''}
                  alt={spotlight.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>

              {/* Floating chips */}
              <span
                data-spec-chip
                className="absolute -left-3 top-6 rounded-xl bg-background px-3 py-1.5 font-mono text-xs font-medium shadow-md"
              >
                {spotlight.brand.name}
              </span>
              <span
                data-spec-chip
                className="absolute -right-2 top-1/3 rounded-xl bg-foreground px-3 py-1.5 font-mono text-xs font-medium text-background shadow-md"
              >
                ★ {spotlight.rating.toFixed(1)}
              </span>

              {/* Price card */}
              <div className="absolute -bottom-5 left-5 right-5 flex items-center justify-between rounded-2xl bg-background/95 px-5 py-4 shadow-lg backdrop-blur">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Featured</p>
                  <p className="truncate font-display font-bold">{spotlight.name}</p>
                </div>
                <p className="shrink-0 font-display text-lg font-extrabold text-accent">
                  {formatNpr(spotlight.price)}
                </p>
              </div>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
