"use client";

import { useRef } from "react";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";

interface StaggerProps {
  children: React.ReactNode;
  className?: string;
  /** Seconds between items. */
  stagger?: number;
  /** Distance items rise, in px. */
  y?: number;
  /** ScrollTrigger start. */
  start?: string;
  delay?: number;
}

/**
 * One-shot entrance for a group, triggered when it scrolls into view:
 * - `[data-reveal]` descendants rise and fade in, in DOM order;
 * - `[data-line]` descendants (hairline rules) draw from the left.
 * Server components mark their elements with the attributes; this wrapper
 * only adds behaviour. Nothing is hidden without JS or for reduced motion.
 */
export function Stagger({ children, className, stagger = 0.08, y = 28, start = "top 85%", delay = 0 }: StaggerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        const root = ref.current;
        if (!root) return;
        const items = root.querySelectorAll<HTMLElement>("[data-reveal]");
        const lines = root.querySelectorAll<HTMLElement>("[data-line]");
        const tl = gsap.timeline({ delay, scrollTrigger: { trigger: root, start, once: true } });
        if (lines.length) {
          tl.from(lines, { scaleX: 0, transformOrigin: "0% 50%", duration: 1.4, ease: "expo.inOut", stagger: stagger * 0.75 }, 0);
        }
        if (items.length) {
          tl.from(items, { y, autoAlpha: 0, duration: 1.1, ease: "expo.out", stagger }, lines.length ? 0.15 : 0);
        }
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
