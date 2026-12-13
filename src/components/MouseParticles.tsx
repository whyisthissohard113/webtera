"use client";

import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";

interface Particle {
  id: number;
  x: number;
  y: number;
  text: string;
}

const codeSnippets = [
  "const",
  "let",
  "var",
  "function",
  "=>",
  "return",
  "if",
  "else",
  "import",
  "export",
  "from",
  "async",
  "await",
  "try",
  "catch",
  "{}",
  "[]",
  "()",
  ";",
  "&&",
  "||",
  "==",
  "!=",
  "+=",
  "++",
];

export default function MouseParticles() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [enabled, setEnabled] = useState(false);
  const lastTime = useRef(0);
  const particleId = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const particleRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const animatedParticles = useRef<Set<number>>(new Set());
  const fadeTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Decorative pointer-only effect: never run on touch-only/coarse-pointer devices
    // and respect reduced motion to avoid unnecessary listeners/timers/animations.
    const finePointerQuery = window.matchMedia("(pointer: fine) and (hover: hover)");
    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateEnabled = () => {
      const nextEnabled = finePointerQuery.matches && !reduceMotionQuery.matches;
      setEnabled(nextEnabled);
      if (!nextEnabled) {
        setParticles([]);
        animatedParticles.current.clear();
      }
    };

    updateEnabled();

    const handleFinePointerChange = () => updateEnabled();
    const handleReduceMotionChange = () => updateEnabled();

    // Support both modern and legacy MediaQueryList listener APIs.
    if (finePointerQuery.addEventListener) {
      finePointerQuery.addEventListener("change", handleFinePointerChange);
      reduceMotionQuery.addEventListener("change", handleReduceMotionChange);
    } else {
      finePointerQuery.addListener(handleFinePointerChange);
      reduceMotionQuery.addListener(handleReduceMotionChange);
    }

    return () => {
      if (finePointerQuery.removeEventListener) {
        finePointerQuery.removeEventListener("change", handleFinePointerChange);
        reduceMotionQuery.removeEventListener("change", handleReduceMotionChange);
      } else {
        finePointerQuery.removeListener(handleFinePointerChange);
        reduceMotionQuery.removeListener(handleReduceMotionChange);
      }
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === "undefined") return;

    const handleMouseMove = (e: MouseEvent) => {
      // Avoid creating particles while tab is hidden.
      if (document.visibilityState === "hidden") return;

      const now = performance.now();
      if (now - lastTime.current < 100) return;
      lastTime.current = now;

      if (Math.random() > 0.3) return;

      const newParticle = {
        id: particleId.current++,
        x: e.clientX,
        y: e.clientY,
        text: codeSnippets[Math.floor(Math.random() * codeSnippets.length)],
      };

      setParticles((prev) => [...prev, newParticle].slice(-6));
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        // Pause by clearing existing decorative particles; no timers/listeners keep running work.
        setParticles([]);
        animatedParticles.current.clear();
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [enabled]);

  useEffect(() => {
    const currentIds = new Set(particles.map((p) => p.id));

    particles.forEach((particle) => {
      const element = particleRefs.current.get(particle.id);
      if (!element) return;

      if (!animatedParticles.current.has(particle.id)) {
        gsap.set(element, {
          x: particle.x,
          y: particle.y,
          xPercent: -50,
          yPercent: -50,
          opacity: 0,
          scale: 0.5,
        });

        gsap.to(element, {
          opacity: 0.8,
          scale: 1,
          duration: 0.6,
          ease: "power2.out",
        });

        animatedParticles.current.add(particle.id);
      }
    });

    animatedParticles.current.forEach((id) => {
      if (!currentIds.has(id)) {
        animatedParticles.current.delete(id);
        const staleElement = particleRefs.current.get(id);
        if (staleElement) {
          gsap.killTweensOf(staleElement);
        }
      }
    });
  }, [particles]);

  useEffect(() => {
    if (fadeTimeoutRef.current !== null) {
      window.clearTimeout(fadeTimeoutRef.current);
      fadeTimeoutRef.current = null;
    }

    if (particles.length > 0) {
      fadeTimeoutRef.current = window.setTimeout(() => {
        const firstParticle = particles[0];
        if (!firstParticle) return;
        const element = particleRefs.current.get(firstParticle.id);
        if (element) {
          gsap.to(element, {
            opacity: 0,
            scale: 0.5,
            duration: 0.6,
            ease: "power2.out",
            onComplete: () => {
              animatedParticles.current.delete(firstParticle.id);
              setParticles((prev) => prev.slice(1));
            },
          });
        } else {
          animatedParticles.current.delete(firstParticle.id);
          setParticles((prev) => prev.slice(1));
        }
      }, 600);
    }

    return () => {
      if (fadeTimeoutRef.current !== null) {
        window.clearTimeout(fadeTimeoutRef.current);
        fadeTimeoutRef.current = null;
      }
    };
  }, [particles]);

  useEffect(() => {
    const particleMap = particleRefs.current;
    const animatedSet = animatedParticles.current;
    return () => {
      if (fadeTimeoutRef.current !== null) {
        window.clearTimeout(fadeTimeoutRef.current);
        fadeTimeoutRef.current = null;
      }
      // Kill any active tweens on unmount to avoid leaked animations.
      particleMap.forEach((element) => {
        gsap.killTweensOf(element);
      });
      animatedSet.clear();
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-40 hidden md:block overflow-hidden"
      style={{ contain: "layout style paint" }}
    >
      {particles.map((particle) => (
        <div
          key={particle.id}
          ref={(el) => {
            if (el) {
              particleRefs.current.set(particle.id, el);
            } else {
              const existing = particleRefs.current.get(particle.id);
              if (existing) {
                gsap.killTweensOf(existing);
              }
              particleRefs.current.delete(particle.id);
            }
          }}
          className="absolute text-primary/60 font-mono text-[10px] select-none whitespace-nowrap touch-none"
          style={{
            willChange: "transform, opacity",
          }}
        >
          {particle.text || ""}
        </div>
      ))}
    </div>
  );
}
