"use client";

import { useRef } from "react";
import { MOTION, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface MarqueeProps {
  items: string[];
  className?: string;
  /** Seconds for one full loop at rest. */
  loop?: number;
}

/**
 * Large type that drifts sideways and reacts to scrolling: it speeds up with
 * scroll velocity, follows the scroll direction and leans slightly into the
 * motion, then eases back to a slow drift. Purely decorative (the same words
 * appear as real content elsewhere), so it is hidden from assistive tech.
 * Reduced motion: a static row.
 */
export function Marquee({ items, className, loop = 38 }: MarqueeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        const el = track.current;
        if (!el) return;
        const setX = gsap.quickSetter(el, "xPercent");
        const setSkew = gsap.quickSetter(el, "skewX", "deg");
        const base = 50 / loop; // % of the doubled track per second
        let position = 0;
        let direction = -1;
        let boost = 0;
        let skew = 0;
        let visible = false;

        const trigger = ScrollTrigger.create({
          trigger: ref.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (visible = self.isActive),
          onUpdate: (self) => {
            direction = self.direction === 1 ? -1 : 1;
            const velocity = self.getVelocity();
            boost = Math.min(Math.abs(velocity) / 120, 14);
            skew = gsap.utils.clamp(-7, 7, velocity / -260);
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
          trigger.kill();
        };
      });
    },
    { scope: ref },
  );

  const row = (copy: number) => (
    <div className="flex shrink-0 items-center" key={copy}>
      {items.map((item, index) => (
        <span key={`${copy}-${item}`} className="flex items-center">
          <span className={cn("px-[0.35em]", index % 2 === 1 && "text-outline")}>{item}</span>
          <span className="mx-[0.25em] inline-block size-[0.14em] rotate-45 bg-brand" />
        </span>
      ))}
    </div>
  );

  return (
    <div ref={ref} aria-hidden="true" className={cn("overflow-hidden select-none", className)}>
      <div ref={track} className="flex w-max font-display leading-none whitespace-nowrap will-change-transform">
        {row(0)}
        {row(1)}
      </div>
    </div>
  );
}
