"use client";

import { useRef } from "react";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface HorizontalScrollerProps {
  children: React.ReactNode;
  label: string;
  className?: string;
  trackClassName?: string;
  /** Rendered above the track, pinned with it on desktop. */
  header?: React.ReactNode;
}

/**
 * Desktop (≥1024px, motion allowed): the section pins and vertical scroll
 * drives the track sideways. Everywhere else: a native, swipeable,
 * keyboard-scrollable row with scroll-snap. No horizontal page overflow.
 */
export function HorizontalScroller({ children, label, className, trackClassName, header }: HorizontalScrollerProps) {
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.desktop, () => {
        const trackEl = track.current;
        const viewportEl = viewport.current;
        if (!trackEl || !viewportEl) return;
        const distance = () => Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth);
        gsap.to(trackEl, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
      });
    },
    { scope: section },
  );

  return (
    <section ref={section} aria-label={label} className={cn("overflow-x-clip", className)}>
      {header}
      <div
        ref={viewport}
        tabIndex={0}
        role="region"
        aria-label={`${label}, scrollable`}
        className="no-scrollbar snap-x snap-mandatory overflow-x-auto overscroll-x-contain focus-visible:outline-offset-[-2px] lg:motion-safe:snap-none lg:motion-safe:overflow-x-visible"
      >
        <div ref={track} className={cn("flex w-max gap-4 sm:gap-6 lg:gap-10", trackClassName)}>
          {children}
        </div>
      </div>
    </section>
  );
}
