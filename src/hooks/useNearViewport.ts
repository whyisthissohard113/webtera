"use client";

import { type RefObject, useEffect, useState } from "react";

/**
 * One-shot viewport gate for purely decorative, below-the-fold work.
 *
 * Returns `false` until the observed element first approaches the viewport
 * (default: 200px vertical root margin), then stays `true`. It never affects
 * rendered content or server HTML: callers use it to postpone expensive
 * decorative setup (particle systems, ambient tweens, animated backgrounds)
 * until the user can actually reach that part of the page.
 */
export function useNearViewport<T extends Element>(
  targetRef: RefObject<T | null>,
  rootMargin = "200px 0px"
): boolean {
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    if (isNear) return;

    const target = targetRef.current;
    if (!target) return;

    // No IntersectionObserver (old engines / non-browser test environments):
    // fall back to the previous eager behaviour rather than never activating.
    if (typeof IntersectionObserver === "undefined") {
      setIsNear(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNear(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [isNear, rootMargin, targetRef]);

  return isNear;
}
