"use client";

import { SplitText, gsap } from "@/lib/gsap";

/**
 * The home page's shared scroll language: text "pulls into focus" (from a soft
 * blur and low exposure to sharp) as it crosses the viewport, scrubbed to
 * scroll like a focus ring turning. Call inside a gsap.matchMedia(MOTION.ok)
 * context so everything reverts with it.
 */
const SOFT = { opacity: 0.16, filter: "blur(5px)" };
const SHARP = { opacity: 1, filter: "blur(0px)", ease: "none" };

/** Splits a paragraph or heading into lines that sharpen one after another. Returns a revert function. */
export function focusLines(el: HTMLElement, range = { start: "top 82%", end: "bottom 46%" }) {
  const split = SplitText.create(el, {
    type: "lines",
    autoSplit: true,
    onSplit(self) {
      return gsap.fromTo(
        self.lines,
        { ...SOFT, yPercent: 14 },
        { ...SHARP, yPercent: 0, stagger: 0.35, scrollTrigger: { trigger: el, ...range, scrub: true } },
      );
    },
  });
  return () => split.revert();
}

/** Sharpens a group of elements in order, against one trigger. */
export function focusGroup(targets: Element[], trigger: Element, range = { start: "top 90%", end: "top 55%" }) {
  if (!targets.length) return;
  gsap.fromTo(targets, { ...SOFT, y: 28 }, { ...SHARP, y: 0, stagger: 0.18, scrollTrigger: { trigger, ...range, scrub: true } });
}

/** Draws a hairline rule from the left. */
export function drawRule(el: Element, trigger: Element = el, range = { start: "top 95%", end: "top 60%" }) {
  gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, transformOrigin: "0% 50%", ease: "none", scrollTrigger: { trigger, ...range, scrub: true } });
}
