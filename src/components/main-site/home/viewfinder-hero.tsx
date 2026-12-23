"use client";

import { ArrowUpRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Photo } from "@/components/shared/photo";
import { MOTION, SplitText, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/media";

export interface HeroFrame {
  image: MediaAsset;
  title: string;
  place: string;
  category: string;
  href: string;
}

interface ViewfinderHeroProps {
  frames: HeroFrame[];
  /** Two lines, set flush left. */
  lines: [string, string];
  intro: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
}

/** Seconds each frame holds before the shutter fires. */
const HOLD = 6.5;

/** Camera readouts per frame: decorative, like the display on the back of a camera. */
const SETTINGS = [
  { f: "2.8", s: "1/250", iso: "200", mm: "35" },
  { f: "1.8", s: "1/500", iso: "100", mm: "50" },
  { f: "4", s: "1/125", iso: "400", mm: "28" },
  { f: "2", s: "1/320", iso: "160", mm: "85" },
] as const;

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Home hero as a camera: featured work is framed in a viewfinder with live
 * readouts, and a contact strip below steps through it. Each change fires the
 * shutter (curtains + flash) and advances the frame counter.
 *
 * Motion: the viewfinder opens from a letterbox slit, the headline rises line
 * by line, then everything drifts away on scroll. The slideshow pauses on
 * hover, off screen, and from the pause button; with reduced motion it never
 * advances on its own and frames swap without the shutter.
 */
export function ViewfinderHero({ frames, lines, intro, primary, secondary }: ViewfinderHeroProps) {
  const root = useRef<HTMLElement>(null);
  const shutter = useRef<gsap.core.Timeline | null>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(true);
  const [reduced, setReduced] = useState(false);

  const running = playing && !hovered && inView && !reduced && frames.length > 1;
  const frame = frames[active]!;
  const settings = SETTINGS[active % SETTINGS.length]!;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry!.isIntersecting), { threshold: 0.2 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const goTo = useCallback(
    (next: number) => {
      const el = root.current;
      if (!el || next === active || shutter.current?.isActive()) return;
      if (reduced) {
        setActive(next);
        return;
      }
      const curtains = el.querySelectorAll("[data-hero-shutter]");
      const flash = el.querySelector("[data-hero-flash]");
      shutter.current = gsap
        .timeline()
        .to(curtains, { scaleY: 1, duration: 0.16, ease: "power2.in" })
        .call(() => setActive(next))
        .set(flash, { autoAlpha: 0.5 }, "+=0.04")
        .to(curtains, { scaleY: 0, duration: 0.36, ease: "power3.out" }, "<")
        .to(flash, { autoAlpha: 0, duration: 0.45, ease: "power1.out" }, "<");
    },
    [active, reduced],
  );

  const advance = useCallback(() => goTo((active + 1) % frames.length), [active, frames.length, goTo]);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const heading = el.querySelector<HTMLElement>("h1");
      const release = () => el.querySelectorAll("[data-hero-await]").forEach((n) => n.removeAttribute("data-hero-await"));
      const mm = gsap.matchMedia();

      mm.add(MOTION.reduced, () => release());

      mm.add(MOTION.ok, () => {
        const split = heading ? SplitText.create(heading, { type: "lines", mask: "lines" }) : null;
        const viewfinder = el.querySelector("[data-hero-frame]");
        const zoom = el.querySelector("[data-hero-zoom]");
        gsap.set(viewfinder, { clipPath: "inset(47% 0% 47% 0%)" });
        gsap.set(zoom, { scale: 1.22 });
        if (split) gsap.set(split.lines, { yPercent: 115 });
        gsap.set("[data-hero-meta], [data-hero-thumb]", { autoAlpha: 0, y: 16 });
        gsap.set("[data-hero-hud]", { autoAlpha: 0 });
        gsap.set("[data-hero-corner]", { scale: 1.35 });
        release();

        const intro = gsap.timeline({ delay: 0.15 });
        intro
          .to(viewfinder, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.7, ease: "expo.inOut" }, 0)
          .to(zoom, { scale: 1, duration: 2.4, ease: "expo.out" }, 0.25);
        if (split) {
          // Unwrap the line masks once they've risen, or they clip descenders ("y").
          intro.to(split.lines, { yPercent: 0, duration: 1.2, stagger: 0.1, ease: "expo.out", onComplete: () => split.revert() }, 0.45);
        }
        intro
          .to("[data-hero-meta]", { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, ease: "power3.out" }, 0.95)
          .to("[data-hero-hud]", { autoAlpha: 1, duration: 0.6 }, 1.35)
          .to("[data-hero-corner]", { scale: 1, duration: 0.9, ease: "power3.out" }, 1.35)
          .to("[data-hero-thumb]", { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.06, ease: "power3.out" }, 1.5);

        // Scroll-out: the copy lifts away first, the viewfinder sinks and settles.
        gsap
          .timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } })
          .to("[data-hero-copy]", { y: -90, autoAlpha: 0, ease: "none" }, 0)
          .to("[data-hero-panel]", { y: 70, ease: "none" }, 0)
          .to(zoom, { scale: 1.08, ease: "none" }, 0);

        return () => split?.revert();
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-[#0d0c0b] text-[#f3ecdf] lg:h-[100svh] lg:min-h-[680px]"
    >
      <div className="shell grid gap-10 pt-24 pb-10 sm:pt-28 lg:h-full lg:grid-cols-12 lg:gap-8 lg:pt-28 lg:pb-8">
        {/* ——— Copy ——— */}
        <div data-hero-copy="" className="flex flex-col justify-end lg:col-span-5 lg:pb-16">
          <h1 id="hero-title" data-hero-await="" className="font-display text-[clamp(3rem,6.2vw,7rem)] leading-[1.02] tracking-[-0.03em]">
            <span className="block">{lines[0]}</span>
            <span className="block">{lines[1]}</span>
          </h1>
          <p data-hero-meta="" data-hero-await="" className="mt-8 max-w-md font-sans text-base leading-relaxed text-[#e6ddcf]/75 sm:text-lg">
            {intro}
          </p>
          <div data-hero-meta="" data-hero-await="" className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4 font-sans text-sm">
            <Link
              href={primary.href}
              className="inline-flex h-12 items-center border border-[#f3ecdf]/40 px-6 text-[#f3ecdf] transition-colors hover:border-[#f3ecdf] hover:bg-[#f3ecdf] hover:text-[#0d0c0b]"
            >
              {primary.label}
            </Link>
            <span className="text-[#e6ddcf]/60">
              or{" "}
              <Link href={secondary.href} className="link-underline text-[#e6ddcf]/90 hover:text-[#f3ecdf]">
                {secondary.label}
              </Link>
            </span>
          </div>
        </div>

        {/* ——— Viewfinder + contact strip ——— */}
        <div data-hero-panel="" className="flex min-h-0 flex-col gap-4 lg:col-span-7">
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Featured work"
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            className="relative aspect-[4/5] w-full sm:aspect-[3/2] lg:aspect-auto lg:min-h-0 lg:flex-1"
          >
            <div data-hero-frame="" data-hero-await="" className="absolute inset-0 overflow-hidden bg-black">
              <div data-hero-zoom="" className="absolute inset-0">
                {frames.map((item, index) => (
                  <div
                    key={item.href}
                    aria-hidden={index !== active}
                    className={cn("absolute inset-0", index === active ? "opacity-100" : "opacity-0")}
                  >
                    <div className={cn("absolute inset-0", index === active && "motion-safe:animate-[hero-drift_9s_ease-out_forwards]")}>
                      <Photo
                        image={item.image}
                        sizes="(min-width: 1024px) 58vw, 100vw"
                        layout="fill"
                        preload={index === 0}
                        label="none"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* scrims for the readouts */}
              <div aria-hidden="true" className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 to-transparent" />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/70 to-transparent" />

              <Hud frame={frame} settings={settings} index={active} total={frames.length} />

              {/* shutter */}
              <div data-hero-shutter="" aria-hidden="true" className="absolute inset-x-0 top-0 z-20 h-1/2 origin-top scale-y-0 bg-[#0d0c0b]" />
              <div data-hero-shutter="" aria-hidden="true" className="absolute inset-x-0 bottom-0 z-20 h-1/2 origin-bottom scale-y-0 bg-[#0d0c0b]" />
              <div data-hero-flash="" aria-hidden="true" className="invisible absolute inset-0 z-20 bg-white" />
            </div>

            <p className="sr-only" aria-live={running ? "off" : "polite"}>
              {`Frame ${active + 1} of ${frames.length}: ${frame.title}, ${frame.place}`}
            </p>
          </div>

          {/* contact strip */}
          <div className="flex items-stretch gap-3">
            <ol className="grid flex-1 grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-4">
              {frames.map((item, index) => {
                const current = index === active;
                return (
                  <li key={item.href} data-hero-thumb="" data-hero-await="">
                    <button
                      type="button"
                      onClick={() => goTo(index)}
                      aria-label={`Show ${item.title}`}
                      aria-current={current}
                      className={cn(
                        "group relative flex w-full items-center gap-3 pt-3 text-left font-sans transition-opacity duration-300",
                        current ? "opacity-100" : "opacity-50 hover:opacity-85",
                      )}
                    >
                      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[#f3ecdf]/15">
                        {current && !reduced && frames.length > 1 ? (
                          // The bar is the timer: it pauses in place (hover, off screen,
                          // pause button) and advances when it fills.
                          <span
                            key={active}
                            onAnimationEnd={advance}
                            className="absolute inset-0 origin-left animate-[hero-progress_linear_forwards] bg-brand"
                            style={{ animationDuration: `${HOLD}s`, animationPlayState: running ? "running" : "paused" }}
                          />
                        ) : current ? (
                          <span className="absolute inset-0 bg-brand" />
                        ) : null}
                      </span>
                      <span className="relative aspect-[3/2] w-14 shrink-0 overflow-hidden bg-black sm:w-16">
                        <Photo image={item.image} sizes="64px" layout="fill" label="none" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] tracking-[0.18em] text-[#e6ddcf]/60 tabular-nums">{pad(index + 1)}</span>
                        <span className="block truncate text-xs text-[#f3ecdf]">{item.category}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            {frames.length > 1 && !reduced ? (
              <button
                type="button"
                data-hero-thumb=""
                data-hero-await=""
                onClick={() => setPlaying((value) => !value)}
                aria-label={playing ? "Pause slideshow" : "Play slideshow"}
                className="mt-3 grid size-10 shrink-0 place-items-center self-start border border-[#f3ecdf]/20 text-[#f3ecdf]/80 transition-colors hover:border-[#f3ecdf]/50 hover:text-[#f3ecdf]"
              >
                {playing ? <Pause aria-hidden="true" className="size-3.5" /> : <Play aria-hidden="true" className="size-3.5" />}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Viewfinder overlay: frame marks, focus point and the camera's readouts. */
function Hud({
  frame,
  settings,
  index,
  total,
}: {
  frame: HeroFrame;
  settings: (typeof SETTINGS)[number];
  index: number;
  total: number;
}) {
  const corner = "absolute size-6 border-[#f3ecdf]/70 sm:size-8";
  return (
    <div data-hero-hud="" className="absolute inset-0 z-10 font-sans text-[10px] tracking-[0.16em] text-[#f3ecdf]/85 uppercase tabular-nums sm:text-[11px]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-4 sm:inset-6">
        <span data-hero-corner="" className={`${corner} top-0 left-0 origin-top-left border-t border-l`} />
        <span data-hero-corner="" className={`${corner} top-0 right-0 origin-top-right border-t border-r`} />
        <span data-hero-corner="" className={`${corner} bottom-0 left-0 origin-bottom-left border-b border-l`} />
        <span data-hero-corner="" className={`${corner} right-0 bottom-0 origin-bottom-right border-r border-b`} />
      </div>

      {/* focus point */}
      <div aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 h-12 w-16 -translate-1/2 text-[#f3ecdf]/60">
        <span className="absolute top-0 left-0 size-2.5 border-t border-l border-current" />
        <span className="absolute top-0 right-0 size-2.5 border-t border-r border-current" />
        <span className="absolute bottom-0 left-0 size-2.5 border-b border-l border-current" />
        <span className="absolute right-0 bottom-0 size-2.5 border-r border-b border-current" />
      </div>

      <div aria-hidden="true" className="absolute inset-x-8 top-7 flex items-center justify-between sm:inset-x-12 sm:top-10">
        <span className="flex items-center gap-3">
          <span className="border border-current px-1.5 py-0.5">RAW</span>
          <span>AF-C</span>
          <span>{settings.mm}mm</span>
        </span>
        <span>
          [{pad(index + 1)}/{pad(total)}]
        </span>
      </div>

      <div className="absolute inset-x-8 bottom-7 flex items-end justify-between gap-4 sm:inset-x-12 sm:bottom-10">
        <span aria-hidden="true" className="flex items-baseline gap-4 sm:gap-5">
          <span className="text-xs sm:text-sm">{settings.s}</span>
          <span className="text-xs sm:text-sm">F{settings.f}</span>
          <span>ISO {settings.iso}</span>
        </span>
        <Link
          href={frame.href}
          className="group flex items-center gap-2 text-right tracking-[0.12em] normal-case hover:text-[#f3ecdf]"
        >
          <span className="text-xs sm:text-sm">
            {frame.title}
            <span className="text-[#f3ecdf]/60">, {frame.place}</span>
            {frame.image.stock ? <span className="ml-2 text-[10px] tracking-[0.16em] text-[#f3ecdf]/55 uppercase">Temporary stock</span> : null}
          </span>
          <ArrowUpRight aria-hidden="true" className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </div>
  );
}
