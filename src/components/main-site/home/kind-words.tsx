"use client";

import { useEffect, useRef, useState } from "react";
import { MOTION, ScrollTrigger, SplitText, gsap, useGSAP } from "@/lib/gsap";
import { focusGroup, focusLines } from "@/lib/scroll-focus";
import { cn } from "@/lib/utils";
import type { Testimonial } from "@/types/engagement";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * "Kind words", read at the pace of the scroll.
 *
 * Desktop (motion allowed): the section pins and each quote develops word by
 * word, like a print coming up in the tray (faint and soft → sharp); the author
 * settles in, the quote lifts away and the next begins. A counter and a
 * three-part rail at the top track the reading. Phones, tablets and reduced
 * motion get every quote in a column, each pulling into focus as it arrives.
 */
export function KindWords({ testimonials }: { testimonials: Testimonial[] }) {
  const ref = useRef<HTMLElement>(null);
  const [stacked, setStacked] = useState(false);
  const total = testimonials.length;

  // The stacked (pinned) layout applies once the desktop timeline exists; re-measure after the switch.
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [stacked]);

  useGSAP(
    () => {
      const section = ref.current;
      if (!section || !total) return;
      const q = gsap.utils.selector(section);
      const mm = gsap.matchMedia();

      mm.add(MOTION.ok, () => focusLines(q("[data-kw-title]")[0] as HTMLElement));

      mm.add(MOTION.desktop, () => {
        const quotes = q("[data-kw-quote]") as HTMLElement[];
        const bars = q("[data-kw-bar]") as HTMLElement[];
        const count = q("[data-kw-count]")[0] as HTMLElement | undefined;
        const splits = quotes.map((quote) => SplitText.create(quote.querySelector("[data-kw-text]")!, { type: "words" }));

        const SEG = 2; // timeline units per quote
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: section, start: "top top", end: `+=${total * 95}%`, pin: true, scrub: 0.8 },
        });

        quotes.forEach((quote, i) => {
          const at = i * SEG;
          const words = splits[i]!.words;
          const by = quote.querySelector("[data-kw-by]");
          const mark = quote.querySelector("[data-kw-mark]");
          if (i > 0) tl.fromTo(quote, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, at - 0.1);
          tl.fromTo(mark, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" }, at)
            .fromTo(
              words,
              { opacity: 0.1, filter: "blur(3px)" },
              { opacity: 1, filter: "blur(0px)", duration: 0.25, stagger: 1 / Math.max(1, words.length), ease: "power1.out" },
              at + 0.05,
            )
            .fromTo(by, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, at + 1.25)
            .fromTo(bars[i]!, { scaleX: 0 }, { scaleX: 1, duration: SEG - 0.3 }, at);
          if (i < total - 1) tl.to(quote, { autoAlpha: 0, y: -40, duration: 0.25, ease: "power2.in" }, at + SEG - 0.3);
        });
        tl.to({}, { duration: 0.3 });

        tl.eventCallback("onUpdate", () => {
          if (count) count.textContent = pad(gsap.utils.clamp(1, total, Math.floor(tl.time() / SEG) + 1));
        });

        setStacked(true);
        return () => {
          splits.forEach((split) => split.revert());
          setStacked(false);
        };
      });

      mm.add("(prefers-reduced-motion: no-preference) and (max-width: 1023px)", () => {
        const reverts = (q("[data-kw-text]") as HTMLElement[]).map((text) => focusLines(text, { start: "top 85%", end: "bottom 55%" }));
        (q("[data-kw-by]") as HTMLElement[]).forEach((by) => focusGroup([by], by, { start: "top 95%", end: "top 75%" }));
        return () => reverts.forEach((revert) => revert());
      });
    },
    { scope: ref },
  );

  if (!total) return null;

  return (
    <section
      ref={ref}
      aria-labelledby="testimonials-title"
      className={cn(
        "section-y-sm border-t border-line",
        stacked && "flex h-[100svh] min-h-[640px] flex-col py-0 pt-24 pb-12 sm:py-0 sm:pt-24 sm:pb-12",
      )}
    >
      <div className="shell flex w-full flex-1 flex-col">
        <div className="flex items-end justify-between gap-6">
          <h2 id="testimonials-title" data-kw-title="" className="font-display text-display-sm text-muted-foreground">
            Kind words
          </h2>
          <div
            aria-hidden="true"
            className={cn("items-center gap-5 font-sans text-xs text-muted-foreground tabular-nums", stacked ? "flex" : "hidden")}
          >
            <span>
              <span data-kw-count="">01</span> / {pad(total)}
            </span>
            <span className="flex gap-1.5">
              {testimonials.map((t) => (
                <span key={t.id} className="relative h-px w-10 overflow-hidden bg-line">
                  <span data-kw-bar="" className="absolute inset-0 origin-left scale-x-0 bg-brand" />
                </span>
              ))}
            </span>
          </div>
        </div>

        <ol className={cn("mt-12 grid gap-16 sm:gap-20", stacked && "mt-0 flex-1 items-center gap-0 sm:gap-0")}>
          {testimonials.map((t, index) => (
            <li key={t.id} data-kw-quote="" className={cn(stacked && "[grid-area:1/1]", stacked && index > 0 && "invisible")}>
              <figure className="grid gap-6 lg:grid-cols-12 lg:gap-10">
                <span
                  data-kw-mark=""
                  aria-hidden="true"
                  className="font-display text-[clamp(4rem,7vw,7rem)] leading-[0.7] text-brand lg:col-span-1 lg:text-right"
                >
                  &ldquo;
                </span>
                <div className="lg:col-span-10">
                  <blockquote>
                    <p
                      data-kw-text=""
                      className="max-w-[34ch] font-display text-[clamp(1.75rem,3.6vw,3.75rem)] leading-[1.12] text-balance"
                    >
                      {t.quote}
                    </p>
                  </blockquote>
                  <figcaption data-kw-by="" className="mt-8 flex items-center gap-4 font-sans text-sm">
                    <span aria-hidden="true" className="h-px w-10 bg-brand" />
                    <span>
                      <span className="text-foreground">{t.author}</span>
                      <span className="text-muted-foreground">, {t.context}</span>
                    </span>
                  </figcaption>
                </div>
              </figure>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
