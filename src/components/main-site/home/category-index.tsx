"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import { Photo } from "@/components/shared/photo";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { focusGroup, focusLines, openFrame } from "@/lib/scroll-focus";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/portfolio";

interface CategoryIndexProps {
  categories: Array<Category & { projectCount: number }>;
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * "What we photograph", set like a focus dial.
 *
 * Desktop: the disciplines are listed beside a focus scale; one large framed
 * photograph shows the active one. With motion allowed the section pins and
 * each stretch of scroll turns the dial: the next photograph wipes up over the
 * last and settles from a slight zoom while the outgoing one drifts up beneath
 * it (scrubbed, so the reader controls the move); the marker, name and caption
 * follow. With reduced motion it doesn't pin, and pointing at or focusing a
 * name switches the frame instead.
 *
 * Phones get a card grid whose text pulls into focus as it scrolls in.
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
        const reverts = (q("[data-cat-title]") as HTMLElement[]).map((title) => focusLines(title));
        for (const card of q("[data-cat-card]") as HTMLElement[]) {
          focusGroup(Array.from(card.querySelectorAll("[data-cat-focus]")), card, { start: "top 92%", end: "top 60%" });
        }
        return () => reverts.forEach((revert) => revert());
      });

      mm.add(MOTION.phone, () => {
        (q("[data-cat-frame]") as HTMLElement[]).forEach((frame, i) =>
          openFrame(frame, i % 2 ? "inset(16% 0% 16% 22%)" : "inset(16% 22% 16% 0%)"),
        );
      });

      mm.add(MOTION.desktop, () => {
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
      {/* ——— Desktop: focus dial ——— */}
      <div data-cat-stage="" className="relative hidden h-[100svh] min-h-[640px] lg:block">
        <div className="shell grid h-full grid-cols-12 items-center gap-x-10 pt-20 pb-8">
          <div className="col-span-5 flex flex-col">
            <h2 id="categories-title" data-cat-title="" className="font-display text-display-md">
              What we photograph
            </h2>

            <div data-cat-list="" className="relative mt-[clamp(1.75rem,5svh,3.5rem)] pl-8">
              {/* focus scale: one tick per discipline, the brass marker on the active one */}
              <div aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-line">
                <span
                  className="absolute top-0 left-[-1px] w-[3px] bg-brand transition-transform duration-700 ease-cinema"
                  style={{ height: `${100 / total}%`, transform: `translateY(${active * 100}%)` }}
                />
              </div>
              <ol>
                {categories.map((category, index) => (
                  <li key={category.id} className="h-[clamp(2.75rem,7.4svh,4.75rem)]">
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
                      <span data-cat-name="" className="flex items-baseline gap-5">
                        <span className="w-5 font-sans text-xs text-muted-foreground tabular-nums">{pad(index + 1)}</span>
                        <span className="font-display text-[clamp(1.75rem,min(3.3vw,5.4svh),3.5rem)] leading-none tracking-[-0.02em]">
                          {category.name}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>

            <Link href="/portfolio" className="link-underline mt-[clamp(1.5rem,5svh,3rem)] self-start font-sans text-sm text-brand">
              Full portfolio
            </Link>
          </div>

          <div className="col-span-7 col-start-6">
            <div className="ml-auto w-[calc(min(60svh,42vw)*1.25)]">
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

              <div className="relative mt-5 grid font-sans">
                {categories.map((category, index) => {
                  const on = index === active;
                  return (
                    <div
                      key={category.id}
                      aria-hidden={!on}
                      className={cn(
                        "flex items-start justify-between gap-8 [grid-area:1/1] transition-[opacity,transform] ease-cinema",
                        on ? "opacity-100 delay-150 duration-500" : "pointer-events-none translate-y-2 opacity-0 duration-150",
                      )}
                    >
                      <p className="max-w-sm text-sm text-pretty text-muted-foreground">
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

      {/* ——— Phones and tablets: card grid ——— */}
      <div className="shell section-y-sm lg:hidden">
        <div className="mb-10 flex items-end justify-between gap-6">
          <h2 data-cat-title="" className="font-display text-display-md">
            What we photograph
          </h2>
          <Link href="/portfolio" className="link-underline hidden shrink-0 font-sans text-sm text-brand sm:inline">
            Full portfolio
          </Link>
        </div>
        <ul className="grid gap-x-5 gap-y-12 sm:grid-cols-2">
          {categories.map((category, index) => (
            <li key={category.id} data-cat-card="">
              <Link href={category.externalHref ?? `/portfolio/${category.slug}`} className="group/card block">
                <div data-cat-frame="" className="relative aspect-[4/5] overflow-hidden">
                  <Photo
                    image={category.coverImage}
                    sizes="(min-width: 640px) 45vw, 90vw"
                    layout="fill"
                    label="minimal"
                    imageClassName="transition-transform duration-700 ease-cinema group-hover/card:scale-[1.03]"
                  />
                </div>
                <div data-cat-focus="" className="mt-4 flex items-baseline gap-3">
                  <span className="font-sans text-xs text-muted-foreground tabular-nums">{pad(index + 1)}</span>
                  <span className="font-display text-3xl">{category.name}</span>
                </div>
                <p data-cat-focus="" className="mt-2 font-sans text-sm text-pretty text-muted-foreground">
                  {category.summary}{" "}
                  <span className="text-xs whitespace-nowrap">
                    ·{" "}
                    {category.externalHref
                      ? "Opens Saki Weddings"
                      : `${category.projectCount} ${category.projectCount === 1 ? "project" : "projects"}`}
                  </span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/portfolio" className="link-underline mt-10 inline-block font-sans text-sm text-brand sm:hidden">
          Full portfolio
        </Link>
      </div>
    </section>
  );
}
