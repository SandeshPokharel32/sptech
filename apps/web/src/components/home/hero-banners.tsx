'use client';

import type { ProductSummary } from '@gadgethub/shared';
import { gsap } from 'gsap';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { cn, formatNpr } from '@/lib/utils';

const SLIDE_MS = 5500;

interface Slide {
  key: string;
  render: React.ReactNode;
}

/** Hukut-style hero: big promo slider (left) + campaign cards (right). */
export function HeroBanners({
  featured,
  deals,
  maxOff,
}: {
  featured: ProductSummary[];
  deals: ProductSummary[];
  maxOff: number;
}) {
  const spotlightA = featured[0];
  const spotlightB = featured[1] ?? deals[0];
  const sideA = featured[2] ?? featured[0];
  const sideB = featured[3] ?? deals[1] ?? featured[1];

  const slides: Slide[] = [
    {
      key: 'sale',
      render: (
        <Link
          href="/products"
          className="relative flex h-full flex-col justify-center overflow-hidden bg-gradient-to-br from-[#1d4ed8] via-[#1e40af] to-[#172554] px-8 text-white sm:px-12"
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 left-1/3 h-40 w-40 rounded-full bg-indigo-400/20 blur-3xl" />
          <p data-banner className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-200">
            GadgetHub
          </p>
          <h2 data-banner className="mt-3 font-display text-4xl font-extrabold uppercase leading-[0.95] sm:text-6xl">
            Mega Gadget
            <br />
            <span className="text-transparent [-webkit-text-stroke:2px_#fff]">Sale</span>
          </h2>
          {maxOff > 0 && (
            <p data-banner className="mt-4 text-lg font-medium text-blue-100">
              Up to <span className="font-bold text-amber-300">{maxOff}% off</span> on top gadgets
            </p>
          )}
          <span
            data-banner
            className="mt-6 inline-flex w-fit items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#172554]"
          >
            Shop deals <ArrowRight className="h-4 w-4" />
          </span>
          {spotlightA && (
            <div data-banner className="absolute -right-6 bottom-0 top-0 hidden w-2/5 md:block">
              <div className="relative h-full w-full">
                <Image
                  src={spotlightA.images[0] ?? ''}
                  alt={spotlightA.name}
                  fill
                  sizes="40vw"
                  className="rounded-l-[3rem] object-cover opacity-90"
                />
                <div className="absolute inset-0 rounded-l-[3rem] bg-gradient-to-r from-[#1e40af]/70 to-transparent" />
              </div>
            </div>
          )}
        </Link>
      ),
    },
    spotlightB && {
      key: 'spotlight',
      render: (
        <Link
          href={`/products/${spotlightB.slug}`}
          className="relative flex h-full items-center overflow-hidden bg-gradient-to-br from-[#e7e3fb] via-[#dbe3fb] to-[#c9d6f8] px-8 text-[#171a2c] sm:px-12 dark:from-[#23253a] dark:via-[#1f2438] dark:to-[#1a2138] dark:text-white"
        >
          <div className="relative z-10 max-w-[55%]">
            <h2 data-banner className="font-display text-3xl font-bold leading-tight sm:text-5xl">
              {spotlightB.name}
            </h2>
            <p data-banner className="mt-3 text-sm opacity-70">
              {spotlightB.brand.name} · {spotlightB.category.name}
            </p>
            <span
              data-banner
              className="mt-6 inline-flex items-center rounded-full bg-[#171a2c] px-5 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-[#171a2c]"
            >
              starting at just&nbsp;<strong>{formatNpr(spotlightB.price)}</strong>
            </span>
          </div>
          <div data-banner className="absolute bottom-0 right-4 top-6 w-[42%] sm:right-10">
            <div className="relative h-full w-full">
              <Image
                src={spotlightB.images[0] ?? ''}
                alt={spotlightB.name}
                fill
                sizes="40vw"
                className="rounded-t-3xl object-cover shadow-2xl"
              />
            </div>
          </div>
        </Link>
      ),
    },
    {
      key: 'delivery',
      render: (
        <Link
          href="/products"
          className="relative flex h-full flex-col justify-center overflow-hidden bg-gradient-to-br from-[#047857] via-[#059669] to-[#0d9488] px-8 text-white sm:px-12"
        >
          <div className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full bg-emerald-300/20 blur-3xl" />
          <h2 data-banner className="font-display text-4xl font-extrabold leading-[1] sm:text-6xl">
            Free
            <br />
            Delivery
          </h2>
          <p data-banner className="mt-4 max-w-xs text-lg text-emerald-50">
            On all orders above <strong>Rs. 10,000</strong> — anywhere in Nepal.
          </p>
          <span
            data-banner
            className="mt-6 inline-flex w-fit items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-800"
          >
            Start shopping <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
      ),
    },
  ].filter(Boolean) as Slide[];

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);

  const go = useCallback((next: number) => setIndex((next + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const t = setInterval(() => go(index + 1), SLIDE_MS);
    return () => clearInterval(t);
  }, [index, paused, go, slides.length]);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-banner]',
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.07, ease: 'power3.out' },
      );
    }, el);
    return () => ctx.revert();
  }, [index]);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 sm:pt-6">
      <div className="grid gap-4 lg:grid-cols-5">
        {/* Main slider */}
        <div
          ref={sliderRef}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative h-72 overflow-hidden rounded-3xl sm:h-96 lg:col-span-3 lg:h-[26rem]"
        >
          {slides.map((slide, i) => (
            <div key={slide.key} className={cn('absolute inset-0', i === index ? 'block' : 'hidden')}>
              {slide.render}
            </div>
          ))}
          {/* Dots */}
          <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.key}
                onClick={() => go(i)}
                aria-label={`Go to banner ${i + 1}`}
                className={cn(
                  'h-2 rounded-full transition-all duration-300',
                  i === index ? 'w-7 bg-white' : 'w-2 bg-white/50 hover:bg-white/80',
                )}
              />
            ))}
          </div>
        </div>

        {/* Side campaign cards */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-2">
          {sideA && (
            <Link
              href={`/products/${sideA.slug}`}
              className="group relative flex flex-col overflow-hidden rounded-3xl bg-gradient-to-b from-[#e4e0fb] to-[#cfd9fb] p-5 text-[#171a2c] dark:from-[#272a44] dark:to-[#1c2440] dark:text-white"
            >
              <p className="font-display text-lg font-bold leading-snug">{sideA.name}</p>
              <div className="relative mt-3 flex-1 overflow-hidden rounded-2xl">
                <Image
                  src={sideA.images[0] ?? ''}
                  alt={sideA.name}
                  fill
                  sizes="20vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <span className="mt-4 inline-flex w-fit rounded-full bg-[#171a2c] px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-[#171a2c]">
                {formatNpr(sideA.price)}
              </span>
            </Link>
          )}
          {sideB && (
            <Link
              href={`/products/${sideB.slug}`}
              className="group relative flex flex-col justify-end overflow-hidden rounded-3xl bg-black p-5 text-white"
            >
              <Image
                src={sideB.images[0] ?? ''}
                alt={sideB.name}
                fill
                sizes="20vw"
                className="object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <div className="relative">
                <p className="font-display text-lg font-bold leading-snug">{sideB.name}</p>
                <span className="mt-3 inline-flex rounded-full bg-amber-500 px-4 py-2 text-xs font-bold text-black">
                  Available at {formatNpr(sideB.price)}
                </span>
              </div>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
