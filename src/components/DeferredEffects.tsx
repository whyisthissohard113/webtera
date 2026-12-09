"use client";

import dynamic from "next/dynamic";
import { type ReactNode, useEffect, useState } from "react";

// Purely decorative, non-content effects. They carry no SEO, anchor or
// readable-content value:
// - `ssr: false` keeps them out of the server render and initial hydration.
// - The idle/interaction gate below defers downloading their chunks until the
//   main thread is free, so they cannot compete with the hero reveal.
const NoiseOverlay = dynamic(() => import("./NoiseOverlay"), {
  ssr: false,
  loading: () => null,
});

const MouseParticles = dynamic(() => import("./MouseParticles"), {
  ssr: false,
  loading: () => null,
});

const MouseSpotlight = dynamic(() => import("./MouseSpotlight"), {
  ssr: false,
  loading: () => null,
});

const FloatingShapes = dynamic(() => import("./FloatingElements"), {
  ssr: false,
  loading: () => null,
});

/**
 * Renders `children` only once the browser is idle (with a 1500 ms timeout
 * fallback) or the user first interacts. This avoids paying decorative
 * animation/hydration cost during the startup window.
 */
function DeferredMount({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (mounted) return;

    let idleId: number | undefined;
    let timeoutId: number | undefined;
    let cancelled = false;

    const activate = () => {
      if (!cancelled) setMounted(true);
    };

    window.addEventListener("pointermove", activate, {
      once: true,
      passive: true,
    });
    window.addEventListener("scroll", activate, {
      once: true,
      passive: true,
    });
    window.addEventListener("touchstart", activate, {
      once: true,
      passive: true,
    });

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(activate, { timeout: 1500 });
    } else {
      timeoutId = window.setTimeout(activate, 1500);
    }

    return () => {
      cancelled = true;
      window.removeEventListener("pointermove", activate);
      window.removeEventListener("scroll", activate);
      window.removeEventListener("touchstart", activate);
      if (
        idleId !== undefined &&
        typeof window.cancelIdleCallback === "function"
      ) {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [mounted]);

  return mounted ? <>{children}</> : null;
}

/** Fixed, full-viewport decorative overlays rendered outside <main>. */
export function DeferredBackgroundEffects() {
  return (
    <DeferredMount>
      <NoiseOverlay />
      <MouseParticles />
      <MouseSpotlight />
    </DeferredMount>
  );
}

/**
 * Absolutely-positioned floating shapes. Loaded lazily but must stay inside
 * the `relative` <main> so their `absolute inset-0` positioning is unchanged.
 */
export function DeferredFloatingElements() {
  return (
    <DeferredMount>
      <FloatingShapes />
    </DeferredMount>
  );
}
