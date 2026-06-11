'use client';

import type { ProductSummary } from '@gadgethub/shared';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn, formatNpr } from '@/lib/utils';
import { ThreeBackdrop } from './three-backdrop';

gsap.registerPlugin(ScrollTrigger);

const SLIDE_MS = 6500;

export function HeroSlider({ slides }: { slides: ProductSummary[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const slide = slides[index];

  const go = useCallback(
    (next: number) => setIndex((next + slides.length) % slides.length),
    [slides.length],
  );

  // Autoplay
  useEffect(() => {
    if (paused || slides.length < 2) return;
    const t = setInterval(() => go(index + 1), SLIDE_MS);
    return () => clearInterval(t);
  }, [index, paused, go, slides.length]);

  // Entrance animation per slide + idle float on the product image
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-hero-text]',
        { y: 36, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.09, ease: 'power3.out' },
      );
      gsap.fromTo(
        '[data-hero-image]',
        { scale: 0.9, opacity: 0, rotate: -2 },
        { scale: 1, opacity: 1, rotate: 0, duration: 0.9, ease: 'power3.out' },
      );
      gsap.to('[data-hero-image]', {
        y: -14,
        duration: 2.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.9,
      });
    }, el);
    return () => ctx.revert();
  }, [index]);

  // Scroll parallax: glow + image drift at different speeds as you scroll past
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.to('[data-hero-glow]', {
        yPercent: 45,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to('[data-hero-parallax]', {
        yPercent: 18,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  if (!slide) return null;

  return (
    <section
      ref={sectionRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-background to-indigo-50/60 dark:from-[#0b1220] dark:via-[#0a0a0b] dark:to-[#101b38]"
      aria-roledescription="carousel"
    >
      {/* Glow layers (parallax) */}
      <div data-hero-glow className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-blue-400/20 blur-[120px] dark:bg-blue-600/30" />
        <div className="absolute right-0 top-1/3 h-80 w-80 rounded-full bg-indigo-300/20 blur-[100px] dark:bg-indigo-500/20" />
      </div>
      <ThreeBackdrop />

      <div className="relative mx-auto grid min-h-[560px] max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-20">
        {/* Copy */}
        <div className="z-10">
          <p data-hero-text className="mb-4 inline-flex items-center gap-2 rounded-full bg-background/80 px-3.5 py-1.5 text-xs font-medium tracking-wide text-muted shadow-sm backdrop-blur">
            {slide.brand.name} · {slide.category.name}
          </p>
          <h1
            data-hero-text
            className="font-display text-4xl font-bold leading-[1.06] tracking-tight text-foreground sm:text-5xl xl:text-6xl"
          >
            {slide.name}
          </h1>
          <p data-hero-text className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-semibold text-foreground">{formatNpr(slide.price)}</span>
            {slide.compareAt && slide.compareAt > slide.price && (
              <span className="text-lg text-muted line-through">{formatNpr(slide.compareAt)}</span>
            )}
          </p>
          <div data-hero-text className="mt-8 flex flex-wrap gap-3">
            <Link href={`/products/${slide.slug}`}>
              <Button size="lg">
                Shop now <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/products">
              <Button size="lg" variant="outline" className="bg-background/70 backdrop-blur">
                Explore all
              </Button>
            </Link>
          </div>
        </div>

        {/* Product visual */}
        <div data-hero-parallax className="relative z-10 flex justify-center lg:justify-end">
          <Link
            href={`/products/${slide.slug}`}
            data-hero-image
            className="group relative block aspect-square w-72 overflow-hidden rounded-3xl bg-tile shadow-[0_40px_100px_-24px_rgba(37,99,235,0.35)] sm:w-96"
          >
            <Image
              src={slide.images[0] ?? ''}
              alt={slide.name}
              fill
              priority
              sizes="(max-width: 640px) 288px, 384px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          </Link>
        </div>
      </div>

      {/* Controls */}
      {slides.length > 1 && (
        <div className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-4 pb-8 sm:px-6">
          <div className="flex gap-2" role="tablist" aria-label="Slides">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => go(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-selected={i === index}
                role="tab"
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300',
                  i === index ? 'w-8 bg-accent' : 'w-3 bg-foreground/20 hover:bg-foreground/40',
                )}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-foreground shadow-sm transition-colors hover:bg-tile"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-foreground shadow-sm transition-colors hover:bg-tile"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
