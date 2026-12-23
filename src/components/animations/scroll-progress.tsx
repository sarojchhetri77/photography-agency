"use client";

import { useRef } from "react";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Hairline reading-progress bar pinned to the top edge. Reads the live
 * document height on every scroll, so it stays right across client-side
 * navigations without a ScrollTrigger refresh. Decorative: hidden from AT and
 * for reduced motion.
 */
export function ScrollProgress({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION.ok, () => {
      const el = ref.current;
      if (!el) return;
      const setScale = gsap.quickSetter(el, "scaleX");
      let frame = 0;
      const update = () => {
        frame = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScale(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      };
      const schedule = () => {
        if (!frame) frame = requestAnimationFrame(update);
      };
      update();
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
      };
    });
  });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left scale-x-0 bg-brand motion-reduce:hidden",
        className,
      )}
    />
  );
}
