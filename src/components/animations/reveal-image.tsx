"use client";

import { useRef } from "react";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type Direction = "up" | "down" | "left" | "right";

const FROM: Record<Direction, string> = {
  up: "inset(100% 0% 0% 0%)",
  down: "inset(0% 0% 100% 0%)",
  left: "inset(0% 0% 0% 100%)",
  right: "inset(0% 100% 0% 0%)",
};

interface RevealImageProps {
  children: React.ReactNode;
  className?: string;
  direction?: Direction;
  delay?: number;
}

/**
 * Clip-path wipe on enter, with the photograph inside settling from a slight
 * zoom. Visible immediately for reduced motion or without JS.
 */
export function RevealImage({ children, className, direction = "up", delay = 0 }: RevealImageProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        const el = ref.current;
        if (!el) return;
        const inner = el.querySelector<HTMLElement>("[data-photo] > *");
        const trigger = { trigger: el, start: "top 88%", once: true };
        gsap.fromTo(
          el,
          { clipPath: FROM[direction] },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.out", delay, scrollTrigger: trigger },
        );
        if (inner) {
          gsap.fromTo(inner, { scale: 1.16 }, { scale: 1, duration: 2, ease: "expo.out", delay, scrollTrigger: trigger });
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
