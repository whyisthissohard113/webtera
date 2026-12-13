'use client';

import Lenis from 'lenis';
import { ReactNode, useEffect, useRef } from 'react';

export default function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    // Preserve native scrolling for reduced-motion users and avoid a continuous rAF loop.
    if (typeof window === 'undefined') return;
    const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduceMotionQuery.matches) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
      infinite: false,
    });

    lenisRef.current = lenis;

    let running = false;

    const cancelRaf = () => {
      running = false;
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };

    const raf = (time: number) => {
      if (!running) return;
      lenis.raf(time);
      rafIdRef.current = requestAnimationFrame(raf);
    };

    const startRaf = () => {
      if (running) return;
      if (document.visibilityState === 'hidden') return;
      running = true;
      rafIdRef.current = requestAnimationFrame(raf);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        // Pause the continuous loop while hidden to avoid idle main-thread work.
        cancelRaf();
      } else {
        startRaf();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    startRaf();

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      cancelRaf();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return <>{children}</>;
}
