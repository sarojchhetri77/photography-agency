"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { Parallax } from "@/components/animations/parallax";
import { Photo } from "@/components/shared/photo";
import { MOTION, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { focusLines } from "@/lib/scroll-focus";
import type { MediaAsset } from "@/types/media";
import { CameraPlate, type LensCamera } from "./camera-plate";

interface StudioIntroProps {
  tall: MediaAsset;
  wide: MediaAsset;
  /** The lens-on camera that "Through the lens" pushes into. When given, it
   *  takes the tall photo's place and travels down the page to that section. */
  camera?: LensCamera;
}

/**
 * The studio paragraph, set as a scroll-driven sequence:
 *
 *   - Each line of the paragraph pulls into focus (blur and exposure) as it
 *     crosses the viewport, like a focus ring turning.
 *   - The wide photograph opens from an inset frame while it drifts.
 *   - The camera card (top right on desktop, last on phones) holds its place
 *     while the page scrolls past, then grows to fill the screen just as
 *     "Through the lens" pins, landing on that section's identical opening shot
 *     (the push-in takes over from there). Only transform, clip-path and
 *     opacity change per frame. Every screen size.
 *
 * Reduced motion and no-JS get the composed static layout.
 */
export function StudioIntro({ tall, wide, camera }: StudioIntroProps) {
  const ref = useRef<HTMLElement>(null);
  const lensAt = camera?.lens ?? { x: 0.5, y: 0.5 };

  useGSAP(
    () => {
      const section = ref.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const mm = gsap.matchMedia();

      mm.add(MOTION.ok, () => {
        const text = q("[data-intro-text]")[0] as HTMLElement;
        const revertLines = focusLines(text);

        const frame = q("[data-intro-wide]")[0] as HTMLElement;
        const photo = frame.querySelector<HTMLElement>("[data-photo] > img");
        gsap.fromTo(
          frame,
          { clipPath: "inset(16% 14% 16% 14%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: frame, start: "top bottom", end: "top 30%", scrub: true },
          },
        );
        if (photo) {
          gsap.fromTo(
            photo,
            { scale: 1.3 },
            { scale: 1, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } },
          );
        }
        gsap.fromTo(
          q("[data-intro-follow]"),
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.12, scrollTrigger: { trigger: text, start: "bottom 80%", once: true } },
        );

        return revertLines;
      });

      mm.add(MOTION.ok, () => {
        const slot = q("[data-intro-slot]")[0] as HTMLElement | undefined;
        const still = q("[data-intro-still]")[0] as HTMLElement | undefined;
        const plate = q("[data-intro-plate]")[0] as HTMLElement | undefined;
        const lensSection = document.querySelector<HTMLElement>("[data-lens-section]");
        const lensStage = lensSection?.querySelector<HTMLElement>("[data-lens-stage]");
        if (!slot || !still || !plate || !lensSection || !lensStage) return;
        const shade = plate.querySelector<HTMLElement>("[data-camera-shade]")!;
        const falloff = plate.querySelector<HTMLElement>("[data-camera-falloff]")!;
        const ease = gsap.parseEase("power2.inOut");

        // Scroll positions: A the card reaches its hold line, E the lens section
        // starts rising into view, C it pins. Rects are in viewport px.
        const g = { A: 0, E: 0, C: 0, hold: 0, left: 0, docTop: 0, w0: 0, h0: 0, W: 0, H: 0, halfW: 0, halfH: 0, landTop: 0 };

        // The plate is a full-size copy of the lens section's opening shot, scaled
        // down and clipped to the card. Interpolating the visible
        // window and the scale together keeps the content locked to the window,
        // so it ends exactly where "Through the lens" begins.
        const render = (y: number) => {
          let left = g.left;
          let top = g.docTop - y;
          let w = g.w0;
          let h = g.h0;
          let e = 0;
          if (y >= g.A) top = g.hold;
          if (y >= g.E) {
            e = ease(gsap.utils.clamp(0, 1, (y - g.E) / Math.max(1, g.C - g.E)));
            left = gsap.utils.interpolate(g.left, 0, e);
            top = gsap.utils.interpolate(g.hold, g.landTop, e);
            w = gsap.utils.interpolate(g.w0, g.W, e);
            h = gsap.utils.interpolate(g.h0, g.H, e);
          }
          // Cover the window: a wide stage (desktop) is trimmed at the sides, a tall one (phones) at the top and bottom.
          // The photograph stops a little short of the stage (hidden there by the falloff), so the bare card frames only what it covers.
          const s = Math.max(h / (2 * gsap.utils.interpolate(g.halfH, g.H / 2, e)), w / (2 * gsap.utils.interpolate(g.halfW, g.W / 2, e)));
          const insetX = Math.max(0, (g.W - w / s) / 2);
          const insetY = Math.max(0, (g.H - h / s) / 2);
          const x = left + (w - g.W * s) / 2;
          const yTop = top + (h - g.H * s) / 2;
          plate.style.transform = `translate(${(x - g.left).toFixed(2)}px, ${(yTop + y - g.docTop).toFixed(2)}px) scale(${s.toFixed(5)})`;
          plate.style.clipPath = `inset(${insetY.toFixed(2)}px ${insetX.toFixed(2)}px)`;
          shade.style.opacity = String(0.5 + 0.5 * e);
          falloff.style.opacity = String(e);
          const arrived = y >= g.C;
          plate.style.visibility = arrived ? "hidden" : "visible";
          lensSection.toggleAttribute("data-camera-arriving", !arrived);
        };

        const measure = (self: ScrollTrigger) => {
          const rect = slot.getBoundingClientRect();
          g.A = self.start;
          g.C = self.end;
          g.E = Math.max(g.A, g.C - window.innerHeight);
          g.docTop = g.A + g.hold;
          g.left = rect.left;
          g.w0 = rect.width;
          g.h0 = rect.height;
          g.W = lensStage.clientWidth;
          g.H = lensStage.clientHeight;
          g.landTop = lensStage.getBoundingClientRect().top - lensSection.getBoundingClientRect().top;
          plate.style.width = `${g.W}px`;
          plate.style.height = `${g.H}px`;
          // How far the photograph reaches from the lens, on its nearer sides.
          const { offsetWidth: pw, offsetHeight: ph } = plate.querySelector<HTMLElement>("[data-lens-camera-zoom]")!;
          const { x, y } = lensAt;
          g.halfW = Math.min(g.W / 2, x * pw, (1 - x) * pw);
          g.halfH = Math.min(g.H / 2, y * ph, (1 - y) * ph);
        };

        still.style.visibility = "hidden";
        ScrollTrigger.create({
          trigger: slot,
          start: () => `top ${(g.hold = Math.round(Math.max(window.innerHeight * 0.16, 112)))}px`,
          endTrigger: lensSection,
          end: "top top",
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            measure(self);
            render(self.scroll());
          },
          onUpdate: (self) => render(self.scroll()),
        });

        return () => {
          still.style.visibility = "";
          plate.style.cssText = "";
          shade.style.opacity = "";
          falloff.style.opacity = "";
          lensSection.removeAttribute("data-camera-arriving");
        };
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="section-y" aria-labelledby="intro-title">
      <div className="shell grid gap-y-14 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-7 lg:col-start-2 lg:pt-16">
          <h2 id="intro-title" className="sr-only">
            About the studio
          </h2>
          <p data-intro-text="" className="font-display text-display-sm text-balance">
            We are a small studio of photographers and producers. Every commission gets treated like a short film: a treatment, a cast, a
            location and a light worth waiting for. Then we make the photographs and get out of the way.
          </p>
          <Link href="/about" data-intro-follow="" className="link-underline mt-10 inline-block font-sans text-sm text-brand">
            About the studio
          </Link>
        </div>

        {camera ? (
          // Last on phones: from its hold line it grows straight into "Through the lens", with nothing scrolling beneath it.
          <div className="order-last lg:order-none lg:col-span-3 lg:col-start-10 lg:-mt-10">
            <div data-intro-slot="" aria-hidden="true" className="relative ml-auto aspect-[4/5] w-[70%] sm:w-1/2 lg:w-full">
              {/* Static card (reduced motion, no-JS). */}
              <div data-intro-still="" className="absolute inset-0 overflow-hidden bg-surface">
                <Image
                  src={camera.src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 22vw, 70vw"
                  className="object-cover"
                  style={{ objectPosition: `${camera.lens.x * 100}% ${camera.lens.y * 100}%` }}
                />
                <div className="absolute inset-0 bg-black/20" />
              </div>
              {/* Travelling copy of the lens section's opening shot. */}
              <div
                data-intro-plate=""
                className="pointer-events-none invisible absolute top-0 left-0 z-20 origin-top-left overflow-hidden bg-background"
              >
                <CameraPlate camera={camera} promote={false} />
              </div>
            </div>
          </div>
        ) : (
          <Parallax speed={8} className="lg:col-span-3 lg:col-start-10 lg:-mt-10">
            <Photo image={tall} sizes="(min-width: 1024px) 22vw, 70vw" className="ml-auto w-[70%] sm:w-1/2 lg:w-full" />
          </Parallax>
        )}

        <div className="lg:col-span-5 lg:col-start-3 lg:mt-4">
          <div data-intro-wide="" className="w-[88%] will-change-[clip-path] lg:w-full">
            <Photo image={wide} sizes="(min-width: 1024px) 40vw, 90vw" />
          </div>
          <p data-intro-follow="" className="mt-3 font-sans text-xs text-muted-foreground">
            {wide.caption ?? wide.alt}
          </p>
        </div>
      </div>
    </section>
  );
}
