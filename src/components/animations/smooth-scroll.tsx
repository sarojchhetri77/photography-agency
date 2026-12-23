"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { MOTION, ScrollTrigger, gsap } from "@/lib/gsap";

const PREVENT_SELECTOR =
  '[data-lenis-prevent], [role="dialog"], [role="listbox"], [role="menu"], [data-radix-popper-content-wrapper]';

/**
 * Lenis smooth scrolling for the public sites, synced to GSAP's ticker so
 * ScrollTrigger stays in step. Skipped entirely for reduced motion. Touch
 * devices keep native scrolling (Lenis default). Pauses whenever a Radix
 * overlay locks the page (body[data-scroll-locked]).
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (window.matchMedia(MOTION.reduced).matches) return;

    const lenis = new Lenis({
      lerp: 0.11,
      anchors: { offset: -80 },
      prevent: (node) => node instanceof Element && node.closest(PREVENT_SELECTOR) !== null,
    });

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const observer = new MutationObserver(() => {
      if (document.body.hasAttribute("data-scroll-locked")) lenis.stop();
      else lenis.start();
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ["data-scroll-locked"] });

    // Re-measure once web fonts have settled (line heights change trigger positions).
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
