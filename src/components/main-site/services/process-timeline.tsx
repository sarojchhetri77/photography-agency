"use client";

import { useRef } from "react";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";

interface Step {
  title: string;
  text: string;
}

/**
 * The commission process as a timeline. A champagne line fills as you scroll
 * (horizontal on desktop, vertical on smaller screens) and each step comes
 * into focus when the line reaches it. Without JS or with reduced motion,
 * every step is shown in full and the line is complete.
 */
export function ProcessTimeline({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { desktop: "(min-width: 1024px)", motion: MOTION.ok },
        (context) => {
          const { desktop, motion } = context.conditions as { desktop: boolean; motion: boolean };
          const root = ref.current;
          if (!root || !motion) return;
          const fill = root.querySelector<HTMLElement>("[data-fill]");
          const items = gsap.utils.toArray<HTMLElement>("[data-step]", root);

          // A step comes into focus as the fill reaches it.
          const thresholds = items.map((_, index) => index / items.length + 0.03);
          const sync = (progress: number) =>
            items.forEach((item, index) => item.classList.toggle("is-dim", progress < thresholds[index]!));
          sync(0);

          gsap.fromTo(
            fill,
            desktop ? { scaleX: 0, scaleY: 1 } : { scaleY: 0, scaleX: 1 },
            {
              scaleX: 1,
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: desktop ? "top 70%" : "top 75%",
                end: desktop ? "bottom 62%" : "bottom 70%",
                scrub: 0.4,
                onUpdate: (self) => sync(self.progress),
              },
            },
          );

          return () => items.forEach((item) => item.classList.remove("is-dim"));
        },
      );
    },
    { scope: ref },
  );

  return (
    <ol ref={ref} className="relative grid gap-12 pl-10 lg:grid-cols-4 lg:gap-10 lg:pt-14 lg:pl-0">
      {/* Track + fill: vertical on mobile, horizontal on desktop. */}
      <span aria-hidden="true" className="absolute top-2 bottom-2 left-[7px] w-px bg-current/15 lg:top-[7px] lg:right-0 lg:bottom-auto lg:left-0 lg:h-px lg:w-auto" />
      <span
        aria-hidden="true"
        data-fill=""
        className="absolute top-2 bottom-2 left-[7px] w-px origin-top bg-brand lg:top-[7px] lg:right-0 lg:bottom-auto lg:left-0 lg:h-px lg:w-auto lg:origin-left"
      />
      {steps.map((step, index) => (
        <li key={step.title} data-step="" className="group/step relative transition-opacity duration-700 [&.is-dim]:opacity-30">
          <span
            aria-hidden="true"
            className="absolute top-1 -left-10 size-[15px] rounded-full border border-brand bg-brand transition-[background-color,transform] duration-500 group-[.is-dim]/step:scale-75 group-[.is-dim]/step:bg-transparent lg:-top-14 lg:left-0"
          />
          <p className="font-display text-5xl text-brand tabular-nums" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </p>
          <h3 className="mt-4 font-display text-2xl">
            <span className="sr-only">Step {index + 1}: </span>
            {step.title}
          </h3>
          <p className="mt-3 font-sans leading-relaxed opacity-75">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
