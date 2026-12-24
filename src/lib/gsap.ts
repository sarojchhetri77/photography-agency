"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

// Register once for the whole client bundle.
gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

gsap.defaults({ ease: "power3.out", duration: 1 });

// Phones: the address bar sliding in and out resizes the viewport; don't re-measure every trigger for it.
ScrollTrigger.config({ ignoreMobileResize: true });

/** Media queries shared by every animated component. */
export const MOTION = {
  ok: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
  /** Heavy effects (pinning, horizontal scroll, 3D) only on large, fine-pointer screens. */
  desktop: "(prefers-reduced-motion: no-preference) and (min-width: 1024px)",
  tablet: "(prefers-reduced-motion: no-preference) and (min-width: 768px)",
  /** Phones and tablets: lighter, unpinned versions of the desktop sequences. */
  phone: "(prefers-reduced-motion: no-preference) and (max-width: 1023px)",
} as const;

export { gsap, ScrollTrigger, SplitText, useGSAP };
