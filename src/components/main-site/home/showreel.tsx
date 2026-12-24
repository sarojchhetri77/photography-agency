"use client";

import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FilmDialog } from "@/components/shared/film-dialog";
import { StockMark } from "@/components/shared/photo";
import { MOTION, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { focusGroup, focusLines } from "@/lib/scroll-focus";
import { cn } from "@/lib/utils";
import type { FilmAsset } from "@/types/media";

/**
 * The studio reel, walked into like a cinema screen.
 *
 * Desktop (motion allowed): the section pins. The reel plays silently in a
 * small 16:9 window between the words "Show" and "reel"; scrolling opens the
 * window out to the full screen while the footage settles from a slight zoom
 * and the two words slide away to the edges. At full size the title and a
 * "Watch with sound" button arrive, which open the film in the player.
 * Below lg: a full-width frame that opens as it scrolls in. The muted loop
 * plays only while on screen, and never for reduced motion (poster instead).
 */
export function Showreel({ film }: { film: FilmAsset }) {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [pinned]);

  // Play the silent loop only while it is on screen, and only when motion is welcome.
  useEffect(() => {
    const el = video.current;
    const root = stage.current;
    if (!el || !root) return;
    const reduced = window.matchMedia(MOTION.reduced);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !reduced.matches) void el.play().catch(() => undefined);
        else el.pause();
      },
      { threshold: 0.05 },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useGSAP(
    () => {
      const section = ref.current;
      const pin = stage.current;
      if (!section || !pin) return;
      const q = gsap.utils.selector(section);
      const mm = gsap.matchMedia();

      mm.add(MOTION.desktop, () => {
        const frame = q("[data-reel-frame]")[0] as HTMLElement;
        const footage = q("[data-reel-video]")[0] as HTMLElement;
        // The small window: a centred 16:9 box, about a third of the screen wide.
        const box = () => {
          const w = Math.min(pin.clientWidth * 0.34, 620);
          const h = (w * 9) / 16;
          const y = (pin.clientHeight - h) / 2;
          const x = (pin.clientWidth - w) / 2;
          return `inset(${y}px ${x}px ${y}px ${x}px)`;
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: pin, start: "top top", end: "+=140%", pin: true, scrub: 0.8, invalidateOnRefresh: true },
        });
        tl.fromTo(frame, { clipPath: box }, { clipPath: "inset(0px 0px 0px 0px)", duration: 1, ease: "power1.inOut" }, 0)
          .fromTo(footage, { scale: 1.25 }, { scale: 1, duration: 1.1 }, 0)
          .fromTo(
            "[data-reel-word='l']",
            { xPercent: 0, autoAlpha: 1 },
            { xPercent: -70, autoAlpha: 0, duration: 0.7, ease: "power1.in" },
            0.05,
          )
          .fromTo(
            "[data-reel-word='r']",
            { xPercent: 0, autoAlpha: 1 },
            { xPercent: 70, autoAlpha: 0, duration: 0.7, ease: "power1.in" },
            0.05,
          )
          .fromTo("[data-reel-eyebrow]", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25 }, 0)
          .fromTo("[data-reel-shade]", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.85)
          .fromTo("[data-reel-end]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.08, ease: "power2.out" }, 0.9)
          .to({}, { duration: 0.35 });

        // Before the pin: the words and the little window rise into place.
        gsap.fromTo(
          "[data-reel-word], [data-reel-eyebrow]",
          { y: 60, opacity: 0.2 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            stagger: 0.08,
            scrollTrigger: { trigger: section, start: "top 95%", end: "top 25%", scrub: true },
          },
        );

        setPinned(true);
        return () => setPinned(false);
      });

      mm.add(MOTION.phone, () => {
        const revert = focusLines(q("[data-reel-title]")[0] as HTMLElement, { start: "top 90%", end: "bottom 60%" });
        focusGroup(q("[data-reel-intro]"), section, { start: "top 85%", end: "top 45%" });
        const frame = q("[data-reel-frame]")[0] as HTMLElement;
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: frame, start: "top 95%", end: "center 50%", scrub: 0.6 } })
          .fromTo(frame, { clipPath: "inset(18% 24% 18% 24%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, 0)
          .fromTo(q("[data-reel-video]"), { scale: 1.35 }, { scale: 1, duration: 1 }, 0)
          .fromTo(q("[data-reel-end]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 0.7);
        return revert;
      });
    },
    { scope: ref },
  );

  const watch = (
    <button
      type="button"
      className="group/watch inline-flex min-h-12 items-center gap-3 rounded-full border border-white/60 bg-black/20 py-2 pr-6 pl-2 font-sans text-sm text-white backdrop-blur-sm transition-colors duration-300 hover:border-white hover:bg-white hover:text-black"
      aria-label={`Watch ${film.title} with sound (${film.duration})`}
    >
      <span className="flex size-9 items-center justify-center rounded-full bg-white text-black transition-transform duration-500 ease-cinema group-hover/watch:scale-110">
        <Play className="size-3.5 translate-x-px fill-current" aria-hidden="true" />
      </span>
      Watch with sound
    </button>
  );

  return (
    <section ref={ref} aria-labelledby="showreel-title" className="overflow-x-clip">
      <div ref={stage} className={cn("section-y-sm relative", pinned && "h-[100svh] min-h-[640px] overflow-hidden py-0 sm:py-0")}>
        {/* Phones and tablets: a heading and a line above the frame. */}
        <div className={cn("shell mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4", pinned && "hidden")}>
          <h2 id={pinned ? undefined : "showreel-title"} data-reel-title="" className="font-display text-display-md">
            Showreel
          </h2>
          <p data-reel-intro="" className="max-w-sm font-sans text-base leading-relaxed text-muted-foreground">
            The way we work, in motion: light, people and the small moments between frames.
          </p>
        </div>

        <div className={cn("shell", pinned && "absolute inset-0 max-w-none px-0")}>
          <div data-reel-frame="" className={cn("relative aspect-video overflow-hidden bg-surface", pinned && "h-full w-full aspect-auto")}>
            <video
              ref={video}
              data-reel-video=""
              src={film.previewUrl ?? film.videoUrl}
              poster={film.poster.src}
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              tabIndex={-1}
              className="absolute inset-0 size-full object-cover"
            />
            <div
              data-reel-shade=""
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent",
                pinned && "opacity-0",
              )}
            />
            {film.poster.stock ? <StockMark belowHeader={pinned} className={cn(pinned && "right-[clamp(1.25rem,4vw,4rem)]")} /> : null}

            {/* Title and the way into the film with sound. */}
            <div
              className={cn(
                "absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-6 p-5 sm:p-8",
                pinned && "px-[clamp(1.25rem,4vw,4rem)] pb-12 sm:px-[clamp(1.25rem,4vw,4rem)] sm:pb-14",
              )}
            >
              <div data-reel-end="" className={cn("hidden text-white", pinned && "block")}>
                <p className="font-sans text-xs tracking-[0.18em] text-white/70 uppercase">Showreel · {film.duration}</p>
                <p className="mt-3 font-display text-display-md">The studio, in motion</p>
                <p className="mt-3 max-w-md font-sans text-sm text-white/70">{film.description}</p>
              </div>
              <div data-reel-end="">
                <FilmDialog film={film} sizes="100vw" trigger={watch} />
              </div>
            </div>
          </div>
        </div>

        {/* Desktop: the title, split around the small window. */}
        <div
          aria-hidden={pinned ? undefined : true}
          className={cn("pointer-events-none absolute inset-0 hidden items-center justify-center", pinned && "flex")}
        >
          <p
            data-reel-eyebrow=""
            className="absolute top-[calc(50%-min(34vw,620px)*9/32-3.5rem)] font-sans text-xs tracking-[0.18em] text-muted-foreground uppercase"
          >
            Studio reel · {film.duration}
          </p>
          <h2
            id={pinned ? "showreel-title" : undefined}
            className="flex w-full items-center justify-center gap-[calc(min(34vw,620px)+3vw)] font-display text-[clamp(4rem,11vw,11rem)] leading-none"
          >
            <span data-reel-word="l" className="flex-1 text-right">
              Show
            </span>
            <span data-reel-word="r" className="flex-1 text-left">
              reel
            </span>
          </h2>
        </div>
      </div>
    </section>
  );
}
