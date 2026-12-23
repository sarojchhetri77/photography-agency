"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

// Register once for the whole client bundle.
gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

gsap.defaults({ ease: "power3.out", duration: 1 });

/** Media queries shared by every animated component. */
export const MOTION = {
  ok: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
  /** Heavy effects (pinning, horizontal scroll, 3D) only on large, fine-pointer screens. */
  desktop: "(prefers-reduced-motion: no-preference) and (min-width: 1024px)",
  tablet: "(prefers-reduced-motion: no-preference) and (min-width: 768px)",
} as const;

export { gsap, ScrollTrigger, SplitText, useGSAP };
