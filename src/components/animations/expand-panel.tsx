"use client";

import { useRef } from "react";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface ExpandPanelProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  as?: "section" | "div";
}

/**
 * A panel that grows from an inset, rounded card to full bleed as it scrolls
 * in, a scene change between dark and light chapters. Scrubbed, tablet and up.
 */
export function ExpandPanel({ children, className, as: Tag = "section", ...rest }: ExpandPanelProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.tablet, () => {
        gsap.fromTo(
          ref.current,
          { clipPath: "inset(0% 5% 0% 5% round 28px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            ease: "none",
            scrollTrigger: { trigger: ref.current, start: "top bottom", end: "top 25%", scrub: 0.5 },
          },
        );
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref as React.Ref<HTMLDivElement>} className={cn("will-change-[clip-path]", className)} {...rest}>
      {children}
    </Tag>
  );
}
