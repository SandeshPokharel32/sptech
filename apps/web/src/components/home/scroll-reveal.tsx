'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';

gsap.registerPlugin(ScrollTrigger);

/**
 * Fades + slides its children in when scrolled into view.
 * Elements marked with [data-reveal] inside are staggered; otherwise the
 * whole block animates as one.
 */
export function ScrollReveal({
  children,
  className,
  y = 48,
  stagger = 0.08,
}: {
  children: React.ReactNode;
  className?: string;
  y?: number;
  stagger?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const targets = el.querySelectorAll('[data-reveal]');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets.length ? targets : el,
        { y, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          stagger,
          scrollTrigger: { trigger: el, start: 'top 82%', once: true },
        },
      );
    }, el);
    return () => ctx.revert();
  }, [y, stagger]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
