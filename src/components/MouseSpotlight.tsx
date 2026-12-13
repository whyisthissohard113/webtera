"use client";

import { useEffect, useRef } from "react";

export default function MouseSpotlight() {
  const ref = useRef<HTMLDivElement>(null);
  const rafId = useRef<number | null>(null);
  const mousePosition = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Pointer-only decorative effect: skip on touch-only/coarse-pointer devices and
    // respect reduced motion to avoid unnecessary continuous main-thread work.
    const finePointerQuery = window.matchMedia("(pointer: fine) and (hover: hover)");
    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointerQuery.matches || reduceMotionQuery.matches) return;

    let lastUpdate = 0;
    const throttleMs = 32;
    let running = false;
    let hasPointerPosition = false;

    const stopLoop = () => {
      running = false;
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }
    };

    const updateBackground = () => {
      if (!running) return;
      const now = performance.now();
      if (now - lastUpdate < throttleMs) {
        rafId.current = requestAnimationFrame(updateBackground);
        return;
      }
      lastUpdate = now;

      if (ref.current) {
        ref.current.style.background = `radial-gradient(600px circle at ${mousePosition.current.x}px ${mousePosition.current.y}px, rgba(var(--primary-rgb), 0.03), rgba(var(--primary-rgb), 0) 120px)`;
      }
      rafId.current = requestAnimationFrame(updateBackground);
    };

    const startLoop = () => {
      if (running) return;
      if (!hasPointerPosition) return;
      if (document.visibilityState === "hidden") return;
      running = true;
      rafId.current = requestAnimationFrame(updateBackground);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mousePosition.current = { x: e.clientX, y: e.clientY };
      hasPointerPosition = true;
      // Intentionally start on first mousemove so no idle loop burns startup time.
      startLoop();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        stopLoop();
      } else {
        startLoop();
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      stopLoop();
    };
  }, []);

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed inset-0 z-30 hidden md:block"
      style={{
        willChange: "background",
        contain: "layout style paint",
      }}
    />
  );
}
