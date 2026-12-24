"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getLenis } from "@/components/animations/smooth-scroll";
import { Photo } from "@/components/shared/photo";
import { MOTION, ScrollTrigger, SplitText, gsap, useGSAP } from "@/lib/gsap";
import { focusGroup, focusLines, openFrame } from "@/lib/scroll-focus";
import { cn } from "@/lib/utils";
import type { Testimonial } from "@/types/engagement";
import type { MediaAsset } from "@/types/media";

const pad = (n: number) => String(n).padStart(2, "0");
const SEG = 2; // timeline units per featured quote

export interface FeaturedWord extends Testimonial {
  /** A photograph from the shoot the quote is about. */
  image: MediaAsset;
  project?: { title: string; place: string; href: string };
}

interface KindWordsProps {
  /** Up to three quotes for the pinned reading, each paired with a photograph. */
  featured: FeaturedWord[];
  /** Everything else, shown as drifting cards below. */
  more: Testimonial[];
  moreHref?: string;
}

/**
 * "Kind words": three featured quotes read at the pace of the scroll, then the
 * rest as cards that drift past.
 *
 * Desktop (motion allowed): the reading pins. Each quote's photograph wipes up
 * over the last one while the quote develops word by word (faint and soft →
 * sharp), the author settles in, and the quote lifts away for the next. A
 * counter and a clickable rail track the reading and let people skip ahead.
 * Below lg and for reduced motion the featured quotes sit in a column, each
 * photograph opening and each quote pulling into focus.
 *
 * The cards below run in two rows drifting in opposite directions (paused on
 * hover or focus; a plain scrollable row for reduced motion), so any number of
 * quotes fits without adding scroll length.
 */
export function KindWords({ featured, more, moreHref = "/about#kind-words" }: KindWordsProps) {
  const ref = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const reading = useRef<gsap.core.Timeline | null>(null);
  const [stacked, setStacked] = useState(false);
  const total = featured.length;

  // The stacked (pinned) layout applies once the desktop timeline exists; re-measure after the switch.
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [stacked]);

  useGSAP(
    () => {
      const section = ref.current;
      const pin = pinRef.current;
      if (!section || !pin) return;
      const q = gsap.utils.selector(section);
      const mm = gsap.matchMedia();

      mm.add(MOTION.ok, () => {
        const reverts = (q("[data-kw-title]") as HTMLElement[]).map((title) => focusLines(title));
        const moreBlock = q("[data-kw-more]")[0];
        if (moreBlock) focusGroup(q("[data-kw-more-item]"), moreBlock, { start: "top 95%", end: "top 55%" });
        return () => reverts.forEach((revert) => revert());
      });

      if (!total) return;

      mm.add(MOTION.desktop, () => {
        const quotes = q("[data-kw-quote]") as HTMLElement[];
        const bars = q("[data-kw-bar]") as HTMLElement[];
        const count = q("[data-kw-count]")[0] as HTMLElement | undefined;
        const splits = quotes.map((quote) => SplitText.create(quote.querySelector("[data-kw-text]")!, { type: "words" }));

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: pin, start: "top top", end: `+=${total * 70}%`, pin: true, scrub: 0.8 },
        });

        quotes.forEach((quote, i) => {
          const at = i * SEG;
          const words = splits[i]!.words;
          const body = quote.querySelector("[data-kw-body]");
          const frame = quote.querySelector("[data-kw-frame]");
          const image = quote.querySelector("[data-kw-frame] [data-photo] > img");
          const by = quote.querySelectorAll("[data-kw-by]");
          const caption = quote.querySelector("figure > [data-kw-caption]");
          const mark = quote.querySelector("[data-kw-mark]");

          // The photograph: the first settles from a slight zoom, later ones wipe up over the one before.
          if (i > 0) {
            tl.fromTo(
              frame,
              { clipPath: "inset(100% 0% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "power2.inOut" },
              at - 0.3,
            ).fromTo(body, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, at - 0.05);
          }
          if (image) tl.fromTo(image, { scale: 1.18 }, { scale: 1, duration: SEG + 0.3 }, Math.max(0, at - 0.3));

          tl.fromTo(mark, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" }, at)
            .fromTo(
              words,
              { opacity: 0.1, filter: "blur(3px)" },
              { opacity: 1, filter: "blur(0px)", duration: 0.25, stagger: 0.9 / Math.max(1, words.length), ease: "power1.out" },
              at + 0.05,
            )
            .fromTo(by, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.25, stagger: 0.1, ease: "power2.out" }, at + 1.1)
            .fromTo(bars[i]!, { scaleX: 0 }, { scaleX: 1, duration: SEG - 0.3 }, at);
          if (caption && i > 0) tl.fromTo(caption, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, at);
          if (caption && i < total - 1) tl.to(caption, { autoAlpha: 0, duration: 0.15 }, at + SEG - 0.35);
          if (i < total - 1) tl.to(body, { autoAlpha: 0, y: -40, duration: 0.25, ease: "power2.in" }, at + SEG - 0.3);
        });
        tl.to({}, { duration: 0.3 });

        tl.eventCallback("onUpdate", () => {
          if (count) count.textContent = pad(gsap.utils.clamp(1, total, Math.floor(tl.time() / SEG) + 1));
        });

        reading.current = tl;
        setStacked(true);
        return () => {
          reading.current = null;
          splits.forEach((split) => split.revert());
          setStacked(false);
        };
      });

      mm.add(MOTION.phone, () => {
        (q("[data-kw-frame]") as HTMLElement[]).forEach((frame) => openFrame(frame, "inset(10% 8% 10% 8%)"));
        const reverts = (q("[data-kw-text]") as HTMLElement[]).map((text) => {
          const split = SplitText.create(text, { type: "words" });
          gsap.fromTo(
            split.words,
            { opacity: 0.12, filter: "blur(3px)" },
            {
              opacity: 1,
              filter: "blur(0px)",
              ease: "none",
              stagger: 0.12,
              scrollTrigger: { trigger: text, start: "top 88%", end: "bottom 50%", scrub: 0.6 },
            },
          );
          return () => split.revert();
        });
        (q("[data-kw-caption]") as HTMLElement[]).forEach((caption) =>
          focusGroup([caption], caption, { start: "top 95%", end: "top 75%" }),
        );
        return () => reverts.forEach((revert) => revert());
      });
    },
    { scope: ref },
  );

  /** Rail segments skip to the point where that quote has fully developed. */
  const goTo = (index: number) => {
    const tl = reading.current;
    const st = tl?.scrollTrigger;
    if (!tl || !st) return;
    const progress = Math.min(1, (index * SEG + 1.45) / tl.duration());
    const top = st.start + (st.end - st.start) * progress;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(top, { duration: 1.4 });
    else window.scrollTo({ top, behavior: "smooth" });
  };

  if (!total && !more.length) return null;

  return (
    <section ref={ref} aria-labelledby="testimonials-title" className="border-t border-line">
      <div ref={pinRef} className={cn("pt-[clamp(4rem,9vw,8rem)]", stacked && "flex h-[100svh] min-h-[640px] flex-col pt-24 pb-12")}>
        <div className="shell flex w-full flex-1 flex-col">
          <div className="flex items-end justify-between gap-6">
            <h2 id="testimonials-title" data-kw-title="" className="font-display text-display-sm text-muted-foreground">
              Kind words
            </h2>
            <div className={cn("items-center gap-4 font-sans text-xs text-muted-foreground tabular-nums", stacked ? "flex" : "hidden")}>
              <span aria-hidden="true">
                <span data-kw-count="">01</span> / {pad(total)}
              </span>
              <span className="flex gap-1">
                {featured.map((t, index) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={`Read quote ${index + 1} of ${total}`}
                    className="group/bar flex h-6 w-12 cursor-pointer items-center focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    <span className="relative h-px w-full overflow-hidden bg-line transition-colors duration-300 group-hover/bar:bg-muted-foreground">
                      <span data-kw-bar="" className="absolute inset-0 origin-left scale-x-0 bg-brand" />
                    </span>
                  </button>
                ))}
              </span>
            </div>
          </div>

          {total ? (
            <ol className={cn("mt-12 grid gap-20 sm:gap-24", stacked && "mt-8 flex-1 items-center gap-0 sm:gap-0")}>
              {featured.map((t, index) => (
                <li
                  key={t.id}
                  data-kw-quote=""
                  className={cn("grid items-center gap-8 lg:grid-cols-12 lg:gap-10", stacked && "pointer-events-none [grid-area:1/1]")}
                >
                  {/* The photograph from that shoot. */}
                  <figure className="lg:col-span-5">
                    <div
                      data-kw-frame=""
                      className={cn(
                        "relative aspect-[3/2] overflow-hidden bg-surface sm:aspect-[16/10] lg:aspect-[4/5]",
                        stacked && "aspect-auto h-[min(58svh,40vw)] sm:aspect-auto lg:aspect-auto",
                      )}
                    >
                      <Photo image={t.image} sizes="(min-width: 1024px) 36vw, 100vw" layout="fill" label="minimal" />
                    </div>
                    {t.project ? (
                      <figcaption
                        data-kw-caption=""
                        className={cn("mt-3 flex items-baseline justify-between gap-4 font-sans text-xs text-muted-foreground")}
                      >
                        <span>
                          <span className="text-foreground/80">{t.project.title}</span>, {t.project.place}
                        </span>
                        <span className="tabular-nums">{pad(index + 1)}</span>
                      </figcaption>
                    ) : null}
                  </figure>

                  <figure
                    data-kw-body=""
                    className={cn("grid gap-5 lg:col-span-7 lg:grid-cols-7 lg:gap-6", stacked && "pointer-events-auto")}
                  >
                    <span
                      data-kw-mark=""
                      aria-hidden="true"
                      className="font-display text-[clamp(3.5rem,6vw,6rem)] leading-[0.7] text-brand lg:col-span-1 lg:text-right"
                    >
                      &ldquo;
                    </span>
                    <div className="lg:col-span-6">
                      <blockquote>
                        <p
                          data-kw-text=""
                          className="max-w-[30ch] font-display text-[clamp(1.6rem,2.8vw,3rem)] leading-[1.14] text-balance"
                        >
                          {t.quote}
                        </p>
                      </blockquote>
                      <figcaption data-kw-by="" data-kw-caption="" className="mt-8 flex items-center gap-4 font-sans text-sm">
                        <span aria-hidden="true" className="h-px w-10 bg-brand" />
                        <span>
                          <span className="text-foreground">{t.author}</span>
                          <span className="text-muted-foreground">, {t.context}</span>
                        </span>
                      </figcaption>
                      {t.project ? (
                        <div data-kw-by="" className="mt-5 pl-14">
                          <Link
                            href={t.project.href}
                            className="group inline-flex items-center gap-2 font-sans text-sm text-muted-foreground transition-colors duration-300 hover:text-foreground"
                          >
                            See {t.project.title}
                            <ArrowUpRight className="size-4 transition-transform duration-500 ease-cinema group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </Link>
                        </div>
                      ) : null}
                    </div>
                  </figure>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      </div>

      {more.length ? <MoreWords quotes={more} href={moreHref} /> : null}
    </section>
  );
}

/** Two rows of short quotes drifting in opposite directions. */
function MoreWords({ quotes, href }: { quotes: Testimonial[]; href: string }) {
  const rows = quotes.length >= 4 ? [quotes.filter((_, i) => i % 2 === 0), quotes.filter((_, i) => i % 2 === 1)] : [quotes];

  return (
    <div data-kw-more="" className="pt-20 pb-[clamp(4rem,9vw,8rem)] lg:pt-24">
      <div className="shell flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <p data-kw-more-item="" className="font-sans text-xs tracking-[0.18em] text-muted-foreground uppercase">
          More from our clients
        </p>
        <Link
          data-kw-more-item=""
          href={href}
          className="group inline-flex items-center gap-2 font-sans text-sm text-muted-foreground transition-colors duration-300 hover:text-foreground"
        >
          Read all kind words
          <ArrowUpRight className="size-4 transition-transform duration-500 ease-cinema group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      <div className="mt-10 grid gap-5">
        {rows.map((row, r) => {
          // Repeat short rows so one half of the loop is always wider than the screen.
          const half = Array.from({ length: Math.max(1, Math.ceil(6 / row.length)) }, () => row).flat();
          return (
            <div key={r} data-kw-more-item="" className="group/row overflow-x-auto [scrollbar-width:none] motion-safe:overflow-hidden">
              <ul
                className={cn(
                  "flex w-max px-[clamp(1.25rem,4vw,4rem)] motion-safe:animate-[kw-drift_var(--kw-loop)_linear_infinite] motion-safe:px-0 motion-safe:group-focus-within/row:[animation-play-state:paused] motion-safe:group-hover/row:[animation-play-state:paused]",
                  r % 2 === 1 && "motion-safe:[animation-direction:reverse]",
                )}
                style={{ "--kw-loop": `${half.length * 11}s` } as React.CSSProperties}
              >
                {[0, 1].map((copy) =>
                  half.map((t, i) => {
                    const echo = copy === 1 || i >= row.length;
                    return (
                      <li
                        key={`${copy}-${t.id}-${i}`}
                        aria-hidden={echo || undefined}
                        className={cn("flex shrink-0 pr-5", echo && "motion-reduce:hidden")}
                      >
                        <figure className="flex w-[19rem] flex-col justify-between gap-8 border border-line p-7 transition-colors duration-500 hover:border-brand/50 sm:w-[24rem]">
                          <blockquote className="font-display text-xl leading-snug text-foreground/90 sm:text-2xl">
                            <span aria-hidden="true" className="mr-1 text-brand">
                              &ldquo;
                            </span>
                            {t.quote}
                          </blockquote>
                          <figcaption className="font-sans text-xs text-muted-foreground">
                            <span className="text-foreground/80">{t.author}</span>, {t.context}
                          </figcaption>
                        </figure>
                      </li>
                    );
                  }),
                )}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
