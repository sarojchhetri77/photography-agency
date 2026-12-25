"use client";

import { useRef } from "react";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { drawRule, drift, focusGroup, focusLines, openFrame, riseGroup } from "@/lib/scroll-focus";

/**
 * Applies the home page's scroll language (lib/scroll-focus.ts) to marked
 * descendants, so server components only add attributes:
 *
 * - `data-sf-lines`  heading or paragraph: lines pull into focus in turn
 * - `data-sf-item`   element pulls into focus on its own
 * - `data-sf-group`  its `data-sf-focus` descendants pull into focus in order
 * - `data-sf-row`    a list row: its `data-sf-rule` draws in, then its `data-sf-focus` parts sharpen
 * - `data-sf-rule`   (outside a row) a hairline that draws from the left
 * - `data-sf-frame`  a photograph's frame opens from an inset, the image settles (`data-sf-end`: where it's fully open, "top 30%" unless set)
 * - `data-sf-drift`  moves against the scroll by that many % (gentler on phones)
 * - `data-sf-rise`   its `data-sf-rise-item` descendants lift in, in sequence
 *
 * Reduced motion and no-JS: everything is simply there.
 */
export function ScrollFocus({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const all = <T extends Element = HTMLElement>(selector: string) => Array.from(root.querySelectorAll<T & HTMLElement>(selector));
      const mm = gsap.matchMedia();

      mm.add(MOTION.ok, () => {
        const reverts = all("[data-sf-lines]").map((el) => focusLines(el));
        all("[data-sf-item]").forEach((el) => focusGroup([el], el, { start: "top 94%", end: "top 70%" }));
        all("[data-sf-group]").forEach((group) => focusGroup(Array.from(group.querySelectorAll("[data-sf-focus]")), group));
        all("[data-sf-row]").forEach((row) => {
          const rule = row.querySelector("[data-sf-rule]");
          if (rule) drawRule(rule, row, { start: "top 98%", end: "top 62%" });
          focusGroup(Array.from(row.querySelectorAll("[data-sf-focus]")), row, { start: "top 92%", end: "top 58%" });
        });
        all("[data-sf-rule]")
          .filter((rule) => !rule.closest("[data-sf-row]"))
          .forEach((rule) => drawRule(rule));
        all("[data-sf-frame]").forEach((frame) => openFrame(frame, undefined, frame.dataset.sfEnd));
        all("[data-sf-rise]").forEach((group) => riseGroup(Array.from(group.querySelectorAll("[data-sf-rise-item]")), group));
        return () => reverts.forEach((revert) => revert());
      });

      mm.add({ tablet: MOTION.tablet, phone: MOTION.phone }, (context) => {
        const depth = context.conditions?.tablet ? 1 : 0.7;
        all("[data-sf-drift]").forEach((el) => drift(el, (Number(el.dataset.sfDrift) || 6) * depth));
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
