"use client";

import { useRef } from "react";
import { MOTION, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface MarqueeProps {
  items: string[];
  className?: string;
  /** Seconds for one full loop at rest. */
  loop?: number;
  /** Drift right instead of left at rest (useful for crossing bands). */
  reverse?: boolean;
  /**
   * "display": huge serif type, alternate words outlined, diamond separators.
   * "band": small letter-spaced capitals with ✦ separators, for ribbons.
   */
  variant?: "display" | "band";
}

/**
 * Type that drifts sideways and reacts to scrolling: it speeds up with scroll
 * velocity, follows the scroll direction and leans slightly into the motion,
 * then eases back to a slow drift. Runs only while on screen (checked with an
 * IntersectionObserver, which also works inside sticky or pinned parents).
 * Purely decorative, so it is hidden from assistive tech. Reduced motion: a
 * static row.
 */
export function Marquee({ items, className, loop = 38, reverse = false, variant = "display" }: MarqueeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        const el = track.current;
        const root = ref.current;
        if (!el || !root) return;
        const setX = gsap.quickSetter(el, "xPercent");
        const setSkew = gsap.quickSetter(el, "skewX", "deg");
        const rest = reverse ? 1 : -1;
        const base = 50 / loop; // % of the doubled track per second
        const lean = variant === "display" ? 7 : 3;
        let position = reverse ? -50 : 0;
        let direction = rest;
        let boost = 0;
        let skew = 0;
        let visible = false;

        const observer = new IntersectionObserver(([entry]) => {
          visible = Boolean(entry?.isIntersecting);
        });
        observer.observe(root);

        // Page-level scroll velocity; no trigger element to mis-measure.
        const velocityTracker = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            direction = self.direction === 1 ? rest : -rest;
            const velocity = self.getVelocity();
            boost = Math.min(Math.abs(velocity) / 120, 14);
            skew = gsap.utils.clamp(-lean, lean, velocity / -260);
          },
        });

        const tick = (_time: number, deltaMs: number) => {
          if (!visible) return;
          const dt = Math.min(deltaMs, 64) / 1000;
          boost *= 0.94;
          skew *= 0.9;
          position += direction * base * (1 + boost) * dt;
          // Two identical halves: wrap inside (-50, 0] for a seamless loop.
          position = gsap.utils.wrap(-50, 0, position);
          setX(position);
          setSkew(skew);
        };
        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          observer.disconnect();
          velocityTracker.kill();
        };
      });
    },
    { scope: ref },
  );

  const row = (copy: number) => (
    <div className="flex shrink-0 items-center" key={copy}>
      {items.map((item, index) =>
        variant === "display" ? (
          <span key={`${copy}-${item}`} className="flex items-center">
            <span className={cn("px-[0.35em]", index % 2 === 1 && "text-outline")}>{item}</span>
            <span className="mx-[0.25em] inline-block size-[0.14em] rotate-45 bg-brand" />
          </span>
        ) : (
          <span key={`${copy}-${item}`} className="flex items-center">
            <span className="px-[1.6em]">{item}</span>
            <span className="text-brand">✦</span>
          </span>
        ),
      )}
    </div>
  );

  return (
    <div ref={ref} aria-hidden="true" className={cn("overflow-hidden select-none", className)}>
      <div
        ref={track}
        className={cn(
          "flex w-max whitespace-nowrap will-change-transform",
          variant === "display" ? "font-display leading-none" : "font-sans uppercase tracking-[0.32em]",
        )}
      >
        {row(0)}
        {row(1)}
      </div>
    </div>
  );
}
