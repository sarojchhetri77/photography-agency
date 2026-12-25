"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import { Photo } from "@/components/shared/photo";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { focusGroup, focusLines } from "@/lib/scroll-focus";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/portfolio";

interface CategoryIndexProps {
  categories: Array<Category & { projectCount: number }>;
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * "What we photograph", set like a focus dial.
 *
 * The disciplines are listed beside a focus scale; one large framed photograph
 * shows the active one (beside the list from lg, between the title and the
 * list on phones, so the whole dial fits one screen on every size). With motion allowed the section pins and
 * each stretch of scroll turns the dial: the next photograph wipes up over the
 * last and settles from a slight zoom while the outgoing one drifts up beneath
 * it (scrubbed, so the reader controls the move); the marker, name and caption
 * follow. With reduced motion it doesn't pin, and pointing at or focusing a
 * name switches the frame instead.
 */
export function CategoryIndex({ categories }: CategoryIndexProps) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [scrubbing, setScrubbing] = useState(false);
  const total = categories.length;

  useGSAP(
    () => {
      const section = ref.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const mm = gsap.matchMedia();

      mm.add(MOTION.ok, () => {
        const revertTitle = focusLines(q("[data-cat-title]")[0] as HTMLElement);
        const stage = q("[data-cat-stage]")[0] as HTMLElement;
        const list = q("[data-cat-list]")[0] as HTMLElement;
        const frames = q("[data-cat-frame]") as HTMLElement[];
        const photoOf = (frame: HTMLElement) => frame.querySelector<HTMLElement>("[data-photo] > img");

        // Entrance: the window opens and the names sharpen as the section rises.
        gsap.fromTo(
          q("[data-cat-window]"),
          { clipPath: "inset(12% 10% 12% 10%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: stage, start: "top bottom", end: "top top", scrub: true },
          },
        );
        focusGroup(q("[data-cat-name]"), list, { start: "top 88%", end: "top 30%" });

        // The dial: one unit of timeline per discipline. Wipe i runs over
        // [i - 0.8, i - 0.2], so each frame holds for a moment before the next.
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${(total - 1) * 70}%`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        frames.forEach((frame, i) => {
          if (i === 0) return;
          const at = i - 0.8;
          tl.fromTo(
            frame,
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "power2.inOut" },
            at,
          );
          const incoming = photoOf(frame);
          if (incoming) tl.fromTo(incoming, { scale: 1.18 }, { scale: 1, duration: 0.9, ease: "power2.out" }, at);
          const outgoing = photoOf(frames[i - 1]!);
          if (outgoing) tl.fromTo(outgoing, { yPercent: 0 }, { yPercent: -8, duration: 0.6, ease: "power2.inOut" }, at);
        });
        tl.to({}, { duration: 0.2 }, total - 1);

        // The active discipline flips at the midpoint of each wipe.
        let current = -1;
        tl.eventCallback("onUpdate", () => {
          const next = gsap.utils.clamp(0, total - 1, Math.floor(tl.time() + 0.5));
          if (next !== current) setActive((current = next));
        });

        setScrubbing(true);
        return () => {
          revertTitle();
          setScrubbing(false);
          setActive(0);
        };
      });
    },
    { scope: ref },
  );

  const pick = (index: number) => {
    if (!scrubbing) setActive(index);
  };

  return (
    <section ref={ref} className="border-t border-line" aria-labelledby="categories-title">
      {/* ——— The focus dial: one screen on every size ——— */}
      {/* Phones stack title, frame, caption, list and link (the left column dissolves into the stack); lg sets them in two columns. */}
      <div data-cat-stage="" className="relative h-[100svh] min-h-[600px] lg:min-h-[640px]">
        <div className="shell flex h-full flex-col justify-center gap-4 pt-20 pb-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-10 lg:gap-y-0 lg:pb-8">
          <div className="contents lg:col-span-5 lg:flex lg:flex-col">
            <h2 id="categories-title" data-cat-title="" className="order-1 font-display text-display-md lg:order-none">
              What we photograph
            </h2>

            <div data-cat-list="" className="relative order-3 mt-2 pl-6 lg:order-none lg:mt-[clamp(1.75rem,5svh,3.5rem)] lg:pl-8">
              {/* focus scale: one tick per discipline, the brass marker on the active one */}
              <div aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-line">
                <span
                  className="absolute top-0 left-[-1px] w-[3px] bg-brand transition-transform duration-700 ease-cinema"
                  style={{ height: `${100 / total}%`, transform: `translateY(${active * 100}%)` }}
                />
              </div>
              <ol>
                {categories.map((category, index) => (
                  <li key={category.id} className="h-[clamp(2rem,4.2svh,2.5rem)] lg:h-[clamp(2.75rem,7.4svh,4.75rem)]">
                    <Link
                      href={category.externalHref ?? `/portfolio/${category.slug}`}
                      aria-current={index === active ? "true" : undefined}
                      onPointerEnter={() => pick(index)}
                      onFocus={() => pick(index)}
                      className={cn(
                        "flex h-full items-center transition-[opacity,transform] duration-500 ease-cinema focus-visible:opacity-100",
                        index === active ? "translate-x-2 opacity-100" : "opacity-25 hover:opacity-60",
                      )}
                    >
                      <span data-cat-name="" className="flex items-baseline gap-4 lg:gap-5">
                        <span className="w-5 font-sans text-xs text-muted-foreground tabular-nums">{pad(index + 1)}</span>
                        <span className="font-display text-[1.375rem] leading-none tracking-[-0.02em] lg:text-[clamp(1.75rem,min(3.3vw,5.4svh),3.5rem)]">
                          {category.name}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>

            <Link
              href="/portfolio"
              className="link-underline order-4 self-start font-sans text-sm text-brand lg:order-none lg:mt-[clamp(1.5rem,5svh,3rem)]"
            >
              Full portfolio
            </Link>
          </div>

          <div className="order-2 lg:order-none lg:col-span-7 lg:col-start-6">
            <div className="w-[min(100%,calc((100svh-32rem)*1.25))] lg:ml-auto lg:w-[calc(min(60svh,42vw)*1.25)]">
              <div data-cat-window="" aria-hidden="true" className="relative aspect-[5/4] w-full overflow-hidden bg-surface">
                {categories.map((category, index) => (
                  <div
                    key={category.id}
                    data-cat-frame=""
                    className={cn(
                      "absolute inset-0 overflow-hidden",
                      !scrubbing && "motion-safe:transition-opacity motion-safe:duration-500",
                      scrubbing || index === active ? "opacity-100" : "opacity-0",
                    )}
                  >
                    <Photo image={category.coverImage} sizes="(min-width: 1024px) 56vw, 100vw" layout="fill" label="none" />
                  </div>
                ))}
                {/* viewfinder marks and frame counter */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/45 to-transparent" />
                <div className="pointer-events-none absolute inset-4 text-[#f3ecdf]/80">
                  <span className="absolute top-0 left-0 size-6 border-t border-l border-current" />
                  <span className="absolute top-0 right-0 size-6 border-t border-r border-current" />
                  <span className="absolute bottom-0 left-0 size-6 border-b border-l border-current" />
                  <span className="absolute right-0 bottom-0 size-6 border-r border-b border-current" />
                  <span className="absolute top-2 left-9 font-sans text-[11px] tracking-[0.14em] tabular-nums">
                    {pad(active + 1)} / {pad(total)}
                  </span>
                </div>
              </div>

              <div className="relative mt-3 grid font-sans lg:mt-5">
                {categories.map((category, index) => {
                  const on = index === active;
                  return (
                    <div
                      key={category.id}
                      aria-hidden={!on}
                      className={cn(
                        "flex items-start justify-between gap-5 [grid-area:1/1] transition-[opacity,transform] ease-cinema lg:gap-8",
                        on ? "opacity-100 delay-150 duration-500" : "pointer-events-none translate-y-2 opacity-0 duration-150",
                      )}
                    >
                      <p className="max-w-sm text-[13px] text-pretty text-muted-foreground lg:text-sm">
                        {category.summary}
                        <span className="mt-1 block text-xs tabular-nums">
                          {category.externalHref
                            ? "Opens Saki Weddings"
                            : `${category.projectCount} ${category.projectCount === 1 ? "project" : "projects"}`}
                          {category.coverImage.stock ? <span className="ml-3 tracking-[0.14em] uppercase">Temporary stock</span> : null}
                        </span>
                      </p>
                      <Link
                        href={category.externalHref ?? `/portfolio/${category.slug}`}
                        tabIndex={on ? undefined : -1}
                        className="group/view inline-flex shrink-0 items-center gap-1.5 text-sm text-brand"
                      >
                        <span className="link-underline">View {category.name.toLowerCase()}</span>
                        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover/view:translate-x-0.5 group-hover/view:-translate-y-0.5" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
