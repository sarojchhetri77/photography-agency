"use client";

import { useRef } from "react";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface ScrubImageProps {
  children: React.ReactNode;
  className?: string;
  /** Starting inset of the frame, in %, before it opens to full size. */
  inset?: number;
}

/**
 * Scroll-scrubbed reveal: the frame opens from an inset window to full size
 * while the photograph inside slowly pulls back from a zoom, tied to scroll
 * position rather than time, so it feels like a camera move. Tablet and up;
 * on phones and for reduced motion the image just sits there.
 */
export function ScrubImage({ children, className, inset = 10 }: ScrubImageProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.tablet, () => {
        const el = ref.current;
        if (!el) return;
        const inner = el.querySelector<HTMLElement>("[data-photo] > img, [data-photo] > div");
        gsap.fromTo(
          el,
          { clipPath: `inset(${inset}% ${inset}% ${inset}% ${inset}%)` },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "center 55%", scrub: 0.6 },
          },
        );
        if (inner) {
          gsap.fromTo(
            inner,
            { scale: 1.28, yPercent: -4 },
            {
              scale: 1,
              yPercent: 4,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
            },
          );
        }
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={cn("will-change-[clip-path]", className)}>
      {children}
    </div>
  );
}
