"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Photo } from "@/components/shared/photo";
import { formatDate } from "@/lib/format";
import { MOTION, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { focusLines } from "@/lib/scroll-focus";
import { cn } from "@/lib/utils";
import type { Category, PortfolioProject } from "@/types/portfolio";

interface FeaturedProjectsProps {
  projects: PortfolioProject[];
  categories: Category[];
}

const pad = (n: number) => String(n).padStart(2, "0");

/** One sprocket hole every 28px, drawn once as a tile. */
const SPROCKETS = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="9"><rect x="7" width="14" height="9" rx="2" fill="#f3ecdf" fill-opacity="0.13"/></svg>',
)}")`;

/**
 * "Selected work" as a strip of film running through a gate.
 *
 * Desktop (motion allowed): the section pins and scrolling advances the strip
 * one frame at a time. Each advance eases in and out, so the strip settles on
 * every frame like a film advance; the frame in the gate is lit, the rest fall
 * back into shadow, and the caption under the gate and the frame counter
 * follow. Phones, tablets and reduced motion get the same strip as a native,
 * swipeable row with a caption under every frame.
 */
export function FeaturedProjects({ projects, categories }: FeaturedProjectsProps) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [gate, setGate] = useState(false);
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const items = projects.map((project) => {
    const category = categoryById.get(project.categoryId);
    return {
      project,
      href: `/portfolio/${category?.slug ?? "work"}/${project.slug}`,
      meta: [category?.name, project.location, formatDate(project.date, "month")].filter(Boolean).join(" · "),
    };
  });
  const frames = items.length + 1; // the last frame is the archive

  // The gate layout (pinned, full-height) only applies once the desktop timeline
  // exists; re-measure every trigger after the switch so pins and starts are exact.
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [gate]);

  useGSAP(
    () => {
      const section = ref.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const mm = gsap.matchMedia();

      mm.add(MOTION.ok, () => focusLines(q("[data-work-title]")[0] as HTMLElement));

      mm.add(MOTION.phone, () => {
        const scroller = q("[data-work-scroller]")[0] as HTMLElement | undefined;
        if (!scroller) return;
        const cells = q("[data-work-cell]") as HTMLElement[];
        const dims = q("[data-work-dim]") as HTMLElement[];
        const images = cells.map((cell) => cell.querySelector("[data-photo] > img") as HTMLElement | null);
        gsap.fromTo(
          q("[data-work-feed]"),
          { xPercent: 35 },
          { xPercent: 0, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "top 35%", scrub: true } },
        );
        // Swiping: the frame nearest the middle is lit and sharp, its neighbours sink back.
        let frame = 0;
        const light = () => {
          frame = 0;
          const centre = scroller.scrollLeft + scroller.clientWidth / 2;
          cells.forEach((cell, i) => {
            const offset = Math.min(1, Math.abs(cell.offsetLeft + cell.offsetWidth / 2 - centre) / cell.offsetWidth);
            if (dims[i]) dims[i].style.opacity = String(offset * 0.6);
            const image = images[i];
            if (image) image.style.transform = `scale(${1 + offset * 0.12})`;
          });
        };
        const onScroll = () => {
          if (!frame) frame = requestAnimationFrame(light);
        };
        light();
        scroller.addEventListener("scroll", onScroll, { passive: true });
        return () => {
          scroller.removeEventListener("scroll", onScroll);
          cancelAnimationFrame(frame);
          dims.forEach((dim) => (dim.style.opacity = ""));
          images.forEach((image) => image && (image.style.transform = ""));
        };
      });

      mm.add(MOTION.desktop, () => {
        const track = q("[data-work-track]")[0] as HTMLElement;
        const cells = q("[data-work-cell]") as HTMLElement[];
        const dims = q("[data-work-dim]") as HTMLElement[];

        // x that puts frame i's centre on the gate (the stage's centre).
        const xFor = (i: number) => section.clientWidth / 2 - (cells[i]!.offsetLeft + cells[i]!.offsetWidth / 2);
        const shade = () => {
          const x = gsap.getProperty(track, "x") as number;
          const centre = section.clientWidth / 2;
          cells.forEach((cell, i) => {
            const offset = Math.abs(x + cell.offsetLeft + cell.offsetWidth / 2 - centre) / cell.offsetWidth;
            dims[i]!.style.opacity = String(Math.min(0.68, offset * 0.68));
          });
        };

        // Entrance: the strip feeds in from the right as the section rises.
        gsap.fromTo(
          q("[data-work-feed]"),
          { xPercent: 18 },
          { xPercent: 0, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "top top", scrub: true } },
        );

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${(frames - 1) * 55}%`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onRefresh: shade,
          },
        });
        tl.set(track, { x: () => xFor(0) }, 0);
        for (let i = 1; i < frames; i++) {
          tl.to(track, { x: () => xFor(i), duration: 1, ease: "power2.inOut" }, i - 1);
        }
        tl.to({}, { duration: 0.25 });

        let current = -1;
        tl.eventCallback("onUpdate", () => {
          shade();
          const next = gsap.utils.clamp(0, frames - 1, Math.round(tl.time()));
          if (next !== current) setActive((current = next));
        });

        setGate(true);
        return () => {
          setGate(false);
          setActive(0);
          dims.forEach((dim) => (dim.style.opacity = ""));
        };
      });
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      aria-labelledby="work-title"
      className={cn(
        "relative overflow-hidden bg-background py-20 sm:py-24",
        "[--bp:clamp(1.1rem,2.6svh,1.6rem)] [--fh:min(52vw,20rem)] sm:[--fh:min(40vw,22rem)] lg:[--fh:min(44svh,26vw)]",
        gate && "flex h-[100svh] min-h-[640px] flex-col justify-center pt-20 pb-6 sm:pt-20 sm:pb-6",
      )}
    >
      <div className="shell mb-8 flex items-end justify-between gap-6 lg:mb-10">
        <h2 id="work-title" data-work-title="" className="font-display text-display-md">
          Selected work
        </h2>
        <div className="flex shrink-0 items-baseline gap-8 font-sans text-sm">
          {gate ? (
            <span className="text-muted-foreground tabular-nums" aria-hidden="true">
              Frame {pad(Math.min(active + 1, items.length))} / {pad(items.length)}
            </span>
          ) : null}
          <Link href="/portfolio" className="link-underline text-brand">
            All projects
          </Link>
        </div>
      </div>

      {/* The strip. Native horizontal scroll until the gate takes over. */}
      <div
        data-work-scroller=""
        className={cn("relative", gate ? "overflow-hidden" : "no-scrollbar snap-x snap-mandatory overflow-x-auto")}
      >
        <div data-work-feed="">
          <ol data-work-track="" className={cn("relative flex w-max", gate ? "px-[50vw]" : "px-[clamp(1.25rem,4vw,4rem)]")}>
            {/* film base, with sprockets top and bottom */}
            <li aria-hidden="true" role="presentation" className="absolute inset-x-0 top-0 h-[calc(var(--fh)+var(--bp)*2)] bg-[#0b0a09]">
              <span
                className="absolute inset-x-0 top-0 h-[var(--bp)]"
                style={{ backgroundImage: SPROCKETS, backgroundRepeat: "repeat-x", backgroundPosition: "0 32%" }}
              />
              <span
                className="absolute inset-x-0 bottom-0 h-[var(--bp)]"
                style={{ backgroundImage: SPROCKETS, backgroundRepeat: "repeat-x", backgroundPosition: "0 68%" }}
              />
            </li>

            {items.map(({ project, href, meta }, index) => (
              <li key={project.id} data-work-cell="" className="relative shrink-0 snap-center px-2.5 py-[var(--bp)]">
                <Link href={href} tabIndex={gate && index !== active ? -1 : undefined} className="group/frame relative block">
                  <div className="relative h-[var(--fh)] w-[calc(var(--fh)*1.5)] overflow-hidden bg-surface">
                    <Photo
                      image={project.coverImage}
                      sizes="(min-width: 1024px) 40vw, 80vw"
                      layout="fill"
                      label="none"
                      imageClassName="transition-transform duration-[1.2s] ease-cinema group-hover/frame:scale-[1.03]"
                    />
                    <div data-work-dim="" aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#0b0a09] opacity-0" />
                  </div>
                  {/* edge print */}
                  <span
                    aria-hidden="true"
                    className="absolute top-[var(--fh)] left-1.5 flex h-[var(--bp)] items-center font-sans text-[9px] tracking-[0.2em] text-[#c9a26b]/55 tabular-nums"
                  >
                    ▸ {pad(index + 1)}A
                  </span>
                  <span className={cn("mt-[calc(var(--bp)+1rem)] block font-sans", gate && "sr-only")}>
                    <span className="block font-display text-2xl text-foreground">{project.title}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{meta}</span>
                    {project.coverImage.stock ? (
                      <span className="mt-1 block text-[11px] tracking-[0.14em] text-muted-foreground uppercase">Temporary stock</span>
                    ) : null}
                  </span>
                </Link>
              </li>
            ))}

            {/* the archive: an unexposed frame at the end of the roll */}
            <li data-work-cell="" className="relative shrink-0 snap-center px-2.5 py-[var(--bp)]">
              <Link
                href="/portfolio"
                tabIndex={gate && active !== frames - 1 ? -1 : undefined}
                className="group/all relative flex h-[var(--fh)] w-[calc(var(--fh)*1.5)] items-center justify-center border border-[#f3ecdf]/10 bg-[#141210]"
              >
                <span className="link-underline font-display text-3xl">See every project</span>
                <span data-work-dim="" aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#0b0a09] opacity-0" />
              </Link>
            </li>
          </ol>
        </div>

        {/* the gate */}
        {gate ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[var(--bp)] left-1/2 h-[var(--fh)] w-[calc(var(--fh)*1.5)] -translate-x-1/2 text-[#f3ecdf]/85"
          >
            <span className="absolute -top-2 -left-2 size-6 border-t border-l border-current" />
            <span className="absolute -top-2 -right-2 size-6 border-t border-r border-current" />
            <span className="absolute -bottom-2 -left-2 size-6 border-b border-l border-current" />
            <span className="absolute -right-2 -bottom-2 size-6 border-r border-b border-current" />
          </div>
        ) : null}
      </div>

      {/* caption under the gate */}
      {gate ? (
        <div className="relative mt-7 grid text-center font-sans">
          {[...items, null].map((item, index) => {
            const on = index === active;
            return (
              <div
                key={item?.project.id ?? "archive"}
                aria-hidden={!on}
                className={cn(
                  "[grid-area:1/1] transition-[opacity,transform] ease-cinema",
                  on ? "opacity-100 delay-150 duration-500" : "pointer-events-none translate-y-2 opacity-0 duration-150",
                )}
              >
                <p className="font-display text-[clamp(1.75rem,2.6vw,2.5rem)] leading-tight">{item ? item.project.title : "The archive"}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {item ? item.meta : `${items.length} featured here; every project lives in the portfolio`}
                  {item?.project.coverImage.stock ? (
                    <span className="ml-3 text-xs tracking-[0.14em] uppercase">Temporary stock</span>
                  ) : null}
                </p>
                <Link
                  href={item ? item.href : "/portfolio"}
                  tabIndex={on ? undefined : -1}
                  className="group/view mt-3 inline-flex items-center gap-1.5 text-sm text-brand"
                >
                  <span className="link-underline">{item ? "View the project" : "See every project"}</span>
                  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover/view:translate-x-0.5 group-hover/view:-translate-y-0.5" />
                </Link>
              </div>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
