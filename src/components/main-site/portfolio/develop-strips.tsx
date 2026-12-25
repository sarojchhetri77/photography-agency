"use client";

import { useRef } from "react";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";

/**
 * Develops one contact strip: its frames come up from dark, left to right, and
 * the grease pencil rings the select. Call inside gsap.matchMedia(MOTION.ok).
 */
export function developStrip(strip: Element, { trigger = strip, start = "top 88%", delay = 0 } = {}) {
  const scrollTrigger = { trigger, start, once: true };
  gsap.fromTo(
    strip.querySelectorAll("[data-develop]"),
    { opacity: 1 },
    { opacity: 0, duration: 0.9, delay, stagger: 0.09, ease: "power2.out", scrollTrigger },
  );
  const ring = strip.querySelector<SVGPathElement>("[data-ring]");
  if (!ring) return;
  const length = drawnLength(ring);
  gsap.fromTo(
    ring,
    { strokeDasharray: `${length} ${length}`, strokeDashoffset: length },
    {
      strokeDashoffset: 0,
      duration: 0.8,
      delay: delay + 0.55,
      ease: "power2.inOut",
      clearProps: "strokeDasharray,strokeDashoffset",
      scrollTrigger: { ...scrollTrigger },
    },
  );
}

/** The path's length in screen px: its stroke doesn't scale with the SVG, so its dashes are measured on screen too. */
function drawnLength(path: SVGPathElement) {
  const svg = path.ownerSVGElement!;
  const { width, height } = svg.viewBox.baseVal;
  const sx = svg.clientWidth / width;
  const sy = svg.clientHeight / height;
  const total = path.getTotalLength();
  const steps = 48;
  let length = 0;
  let from = path.getPointAtLength(0);
  for (let i = 1; i <= steps; i++) {
    const to = path.getPointAtLength((total * i) / steps);
    length += Math.hypot((to.x - from.x) * sx, (to.y - from.y) * sy);
    from = to;
  }
  return Math.ceil(length) + 2;
}

/** Develops every contact strip inside it as each one scrolls into view, so server components can stay on the server. */
export function DevelopStrips({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => ref.current?.querySelectorAll("[data-strip]").forEach((strip) => developStrip(strip)));
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
