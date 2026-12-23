"use client";

import { ArrowUpRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Photo } from "@/components/shared/photo";
import { MOTION, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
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
 * Home hero: featured work fills the screen as a live viewfinder (frame marks,
 * readouts, counter) with the headline set over it. A frame selector steps
 * through the featured projects; each change fires the shutter.
 *
 * Motion
 * - Intro: the frame opens from a letterbox slit while the photo settles,
 *   headline lines rise from their masks, readouts and selector fade up.
 * - Scroll (lg+): the hero holds briefly while the frame pulls back into a
 *   framed shot (scale, with the photo counter-zooming inside) and the copy
 *   lifts away line by line; then the page carries on. Smaller screens get a
 *   light parallax instead. Transforms and opacity only.
 * - Camera roll: pauses on hover, once you start scrolling, off screen and
 *   from the pause button; never advances on its own with reduced motion.
 */
export function ViewfinderHero({ frames, lines, intro, primary, secondary }: ViewfinderHeroProps) {
  const root = useRef<HTMLElement>(null);
  const shutter = useRef<gsap.core.Timeline | null>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [settled, setSettled] = useState(true); // false once the page scrolls past the top
  const [reduced, setReduced] = useState(false);

  const running = playing && !hovered && settled && !reduced && frames.length > 1;
  const frame = frames[active]!;
  const settings = SETTINGS[active % SETTINGS.length]!;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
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
        .set(flash, { autoAlpha: 0.45 }, "+=0.04")
        .to(curtains, { scaleY: 0, duration: 0.38, ease: "power3.out" }, "<")
        .to(flash, { autoAlpha: 0, duration: 0.5, ease: "power1.out" }, "<");
    },
    [active, reduced],
  );

  const advance = useCallback(() => goTo((active + 1) % frames.length), [active, frames.length, goTo]);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const release = () => el.querySelectorAll("[data-hero-await]").forEach((n) => n.removeAttribute("data-hero-await"));
      const q = gsap.utils.selector(el);

      // The camera roll waits while the page is scrolled away from the top.
      let wasSettled = true;
      const watch = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          const now = self.progress < 0.02;
          if (now !== wasSettled) setSettled((wasSettled = now));
        },
        onLeave: () => setSettled((wasSettled = false)),
      });

      const mm = gsap.matchMedia();
      mm.add(MOTION.reduced, () => release());

      mm.add(MOTION.ok, () => {
        gsap.set(q("[data-hero-frame]"), { clipPath: "inset(47% 0% 47% 0%)" });
        gsap.set(q("[data-hero-zoom]"), { scale: 1.2 });
        gsap.set(q("[data-hero-line]"), { yPercent: 110 });
        gsap.set(q("[data-hero-meta]"), { autoAlpha: 0, y: 18 });
        gsap.set(q("[data-hero-hud]"), { autoAlpha: 0 });
        release();

        gsap
          .timeline({ delay: 0.15 })
          .to(
            q("[data-hero-frame]"),
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.6,
              ease: "expo.inOut",
              clearProps: "clipPath",
            },
            0,
          )
          .to(q("[data-hero-zoom]"), { scale: 1, duration: 2.4, ease: "expo.out" }, 0.2)
          .to(q("[data-hero-line]"), { yPercent: 0, duration: 1.25, stagger: 0.1, ease: "expo.out" }, 0.75)
          .to(
            q("[data-hero-meta]"),
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
              stagger: 0.08,
              ease: "power3.out",
            },
            1.15,
          )
          .to(q("[data-hero-hud]"), { autoAlpha: 1, duration: 0.8 }, 1.3);
      });

      // Desktop: hold, pull the frame back, lift the copy away.
      mm.add(MOTION.desktop, () => {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: "+=90%",
              pin: true,
              scrub: 1,
            },
          })
          .fromTo(q("[data-hero-stage]"), { scale: 1 }, { scale: 0.84, duration: 1 }, 0)
          .fromTo(q("[data-hero-depth]"), { scale: 1 }, { scale: 1.14, duration: 1 }, 0)
          // Scroll moves wrappers ([data-hero-lift], [data-hero-hud-lift]); the intro
          // animates the elements inside them, so the two never fight over a value.
          .fromTo(q("[data-hero-hud-lift]"), { opacity: 1 }, { opacity: 0, duration: 0.45 }, 0.05)
          .fromTo(q("[data-hero-lift]"), { y: 0, opacity: 1 }, { y: -80, opacity: 0, duration: 0.55, stagger: 0.07 }, 0)
          // With the copy gone the photograph no longer needs its shade: it ends clean.
          .fromTo(q("[data-hero-scrim]"), { opacity: 1 }, { opacity: 0.15, duration: 0.6 }, 0.25);
      });

      // Smaller screens: no pin, a light parallax as the hero leaves.
      mm.add(`${MOTION.ok} and (max-width: 1023px)`, () => {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          })
          .to(q("[data-hero-depth]"), { yPercent: 10, scale: 1.06 }, 0)
          .to(q("[data-hero-copy]"), { y: -60, opacity: 0 }, 0);
      });

      return () => watch.kill();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="hero-title"
      className="relative min-h-[100svh] overflow-hidden bg-background text-[#f3ecdf] lg:h-[100svh] lg:min-h-[640px]"
    >
      {/* ——— The frame: full screen, pulls back on scroll ——— */}
      <div data-hero-stage="" className="absolute inset-0 origin-[50%_88%] will-change-transform">
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Featured work"
          onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          data-hero-frame=""
          data-hero-await=""
          className="absolute inset-0 overflow-hidden bg-black"
        >
          <div data-hero-depth="" className="absolute inset-0 will-change-transform">
            <div data-hero-zoom="" className="absolute inset-0">
              {frames.map((item, index) => (
                <div
                  key={item.href}
                  aria-hidden={index !== active}
                  className={cn("absolute inset-0", index === active ? "opacity-100" : "opacity-0")}
                >
                  <div className={cn("absolute inset-0", index === active && "motion-safe:animate-[hero-drift_9s_ease-out_forwards]")}>
                    <Photo image={item.image} sizes="100vw" layout="fill" preload={index === 0} label="none" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* legibility: copy sits bottom-left, readouts along the top; fades out with the copy */}
          <div data-hero-scrim="" aria-hidden="true" className="absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/5" />
            <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/60 to-transparent" />
          </div>

          {/* shutter */}
          <div data-hero-shutter="" aria-hidden="true" className="absolute inset-x-0 top-0 z-20 h-1/2 origin-top scale-y-0 bg-[#0d0c0b]" />
          <div
            data-hero-shutter=""
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 z-20 h-1/2 origin-bottom scale-y-0 bg-[#0d0c0b]"
          />
          <div data-hero-flash="" aria-hidden="true" className="invisible absolute inset-0 z-20 bg-white" />

          <p className="sr-only" aria-live={running ? "off" : "polite"}>
            {`Frame ${active + 1} of ${frames.length}: ${frame.title}, ${frame.place}`}
          </p>
        </div>

        <div data-hero-hud-lift="" className="pointer-events-none absolute inset-0">
          <Hud settings={settings} index={active} total={frames.length} />
        </div>
      </div>

      {/* ——— Copy and frame selector ——— */}
      <div
        data-hero-copy=""
        className="shell relative z-10 flex min-h-[100svh] flex-col justify-end pt-32 pb-8 sm:pb-12 lg:h-full lg:min-h-0 lg:pb-14"
      >
        <div className="grid items-end gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 id="hero-title" className="font-sans text-[clamp(3rem,7.2vw,8rem)] leading-[0.95] font-medium tracking-[-0.045em]">
              {lines.map((line) => (
                <span key={line} data-hero-lift="" className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
                  <span data-hero-line="" data-hero-await="" className="block">
                    {line}
                  </span>
                </span>
              ))}
            </h1>
            <div data-hero-lift="">
              <p
                data-hero-meta=""
                data-hero-await=""
                className="mt-7 max-w-lg font-sans text-base leading-relaxed text-[#ece4d6]/80 sm:text-lg"
              >
                {intro}
              </p>
              <div data-hero-meta="" data-hero-await="" className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4 font-sans text-sm">
                <Link
                  href={primary.href}
                  className="inline-flex h-12 items-center bg-[#f3ecdf] px-6 font-medium text-[#0d0c0b] transition-colors hover:bg-white"
                >
                  {primary.label}
                </Link>
                <span className="text-[#ece4d6]/65">
                  or{" "}
                  <Link href={secondary.href} className="link-underline text-[#f3ecdf] hover:text-white">
                    {secondary.label}
                  </Link>
                </span>
              </div>
            </div>
          </div>

          <div data-hero-lift="" className="lg:col-span-5">
            <div data-hero-meta="" data-hero-await="" className="font-sans">
              <div className="flex items-end justify-between gap-4 text-[11px] tracking-[0.16em] text-[#f3ecdf]/85 uppercase tabular-nums">
                <span aria-hidden="true" className="hidden items-baseline gap-4 whitespace-nowrap sm:flex">
                  <span className="text-xs">{settings.s}</span>
                  <span className="text-xs">F{settings.f}</span>
                  <span>ISO {settings.iso}</span>
                </span>
                <Link href={frame.href} className="group flex items-center gap-2 text-right tracking-[0.08em] normal-case hover:text-white">
                  <span className="text-sm">
                    {frame.title}
                    <span className="text-[#f3ecdf]/60">, {frame.place}</span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
              </div>
              {frame.image.stock ? (
                <p className="mt-1 text-right text-[10px] tracking-[0.16em] text-[#f3ecdf]/50 uppercase">Temporary stock</p>
              ) : null}

              <div className="mt-5 flex items-stretch gap-3">
                <ol className="grid flex-1 grid-cols-4 gap-3">
                  {frames.map((item, index) => {
                    const current = index === active;
                    return (
                      <li key={item.href}>
                        <button
                          type="button"
                          onClick={() => goTo(index)}
                          aria-label={`Show ${item.title}`}
                          aria-current={current}
                          className={cn(
                            "relative block w-full pt-3 text-left transition-opacity duration-300",
                            current ? "opacity-100" : "opacity-55 hover:opacity-90",
                          )}
                        >
                          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[#f3ecdf]/25">
                            {current && !reduced && frames.length > 1 ? (
                              // The bar is the timer: it pauses in place and advances when full.
                              <span
                                key={active}
                                onAnimationEnd={advance}
                                className="absolute inset-0 origin-left animate-[hero-progress_linear_forwards] bg-[#f3ecdf]"
                                style={{
                                  animationDuration: `${HOLD}s`,
                                  animationPlayState: running ? "running" : "paused",
                                }}
                              />
                            ) : current ? (
                              <span className="absolute inset-0 bg-[#f3ecdf]" />
                            ) : null}
                          </span>
                          <span className="block text-[11px] tracking-[0.16em] text-[#f3ecdf]/60 tabular-nums">{pad(index + 1)}</span>
                          <span className="mt-0.5 block truncate text-xs text-[#f3ecdf]">{item.category}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
                {frames.length > 1 && !reduced ? (
                  <button
                    type="button"
                    onClick={() => setPlaying((value) => !value)}
                    aria-label={playing ? "Pause slideshow" : "Play slideshow"}
                    className="grid size-10 shrink-0 place-items-center self-end border border-[#f3ecdf]/30 text-[#f3ecdf]/85 transition-colors hover:border-[#f3ecdf]/70 hover:text-white"
                  >
                    {playing ? <Pause aria-hidden="true" className="size-3.5" /> : <Play aria-hidden="true" className="size-3.5" />}
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Viewfinder overlay: frame marks, a focus point on the right third, top readouts. */
function Hud({ settings, index, total }: { settings: (typeof SETTINGS)[number]; index: number; total: number }) {
  const corner = "absolute size-7 border-[#f3ecdf]/60 sm:size-9";
  return (
    <div
      data-hero-hud=""
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 font-sans text-[10px] tracking-[0.16em] text-[#f3ecdf]/80 uppercase tabular-nums sm:text-[11px]"
    >
      <div className="absolute inset-x-4 top-20 bottom-4 sm:inset-x-6 sm:top-24 sm:bottom-6">
        <span className={`${corner} top-0 left-0 border-t border-l`} />
        <span className={`${corner} top-0 right-0 border-t border-r`} />
        <span className={`${corner} bottom-0 left-0 border-b border-l`} />
        <span className={`${corner} right-0 bottom-0 border-r border-b`} />

        <div className="absolute inset-x-10 top-4 flex items-center justify-between sm:inset-x-14 sm:top-5">
          <span className="flex items-center gap-3">
            <span className="border border-current px-1.5 py-0.5">RAW</span>
            <span>AF-C</span>
            <span>{settings.mm}mm</span>
          </span>
          <span>
            [{pad(index + 1)}/{pad(total)}]
          </span>
        </div>
      </div>

      {/* focus point on the right third, clear of the headline */}
      <div className="absolute top-[42%] left-[70%] hidden h-14 w-20 -translate-1/2 text-[#f3ecdf]/55 lg:block">
        <span className="absolute top-0 left-0 size-3 border-t border-l border-current" />
        <span className="absolute top-0 right-0 size-3 border-t border-r border-current" />
        <span className="absolute bottom-0 left-0 size-3 border-b border-l border-current" />
        <span className="absolute right-0 bottom-0 size-3 border-r border-b border-current" />
        <span className="absolute top-1/2 left-1/2 size-1 -translate-1/2 rounded-full bg-current" />
      </div>
    </div>
  );
}
