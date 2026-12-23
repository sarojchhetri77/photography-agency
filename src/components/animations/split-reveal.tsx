"use client";

import { useRef } from "react";
import { MOTION, SplitText, gsap, useGSAP } from "@/lib/gsap";

interface SplitRevealProps {
  /** A single heading or paragraph element; its lines rise from a mask. */
  children: React.ReactElement;
  delay?: number;
  stagger?: number;
  className?: string;
}

/**
 * Line-by-line typographic reveal using GSAP SplitText (re-splits on resize
 * and font load). SplitText keeps the text accessible: the element gets an
 * aria-label and the generated line wrappers are hidden from assistive tech.
 */
export function SplitReveal({ children, delay = 0, stagger = 0.09, className }: SplitRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        const target = ref.current?.firstElementChild;
        if (!target) return;
        target.setAttribute("data-split", "");
        const split = SplitText.create(target, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit(self) {
            return gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.25,
              ease: "expo.out",
              stagger,
              delay,
              scrollTrigger: { trigger: target, start: "top 88%", once: true },
            });
          },
        });
        return () => split.revert();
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
