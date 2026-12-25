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

/** Opens a photograph's frame from an inset while the image inside settles from a zoom. */
export function openFrame(frame: HTMLElement, from = "inset(14% 12% 14% 12%)", end = "top 30%") {
  gsap.fromTo(
    frame,
    { clipPath: from },
    { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end, scrub: true } },
  );
  const image = frame.querySelector("[data-photo] > img");
  if (image) {
    gsap.fromTo(
      image,
      { scale: 1.25 },
      { scale: 1, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } },
    );
  }
}

/** Depth: moves an element against the scroll by `amount` % of its height each way. */
export function drift(el: HTMLElement, amount: number) {
  gsap.fromTo(
    el,
    { yPercent: amount },
    { yPercent: -amount, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
  );
}

/** Lifts a group of elements (photographs: no blur) into place in sequence. */
export function riseGroup(targets: Element[], trigger: Element, range = { start: "top 95%", end: "top 45%" }) {
  if (!targets.length) return;
  gsap.fromTo(targets, { y: 80, opacity: 0.2 }, { y: 0, opacity: 1, ease: "none", stagger: 0.12, scrollTrigger: { trigger, ...range, scrub: true } });
}
