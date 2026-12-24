"use client";

import Link from "next/link";
import { useRef } from "react";
import { Photo } from "@/components/shared/photo";
import { CameraPlate, type LensCamera } from "./camera-plate";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { focusGroup, focusLines } from "@/lib/scroll-focus";
import type { MediaAsset } from "@/types/media";

interface ThroughTheLensProps {
  image: MediaAsset;
  /** e.g. "The Quiet Hours, Porto" */
  caption: string;
  href: string;
  /**
   * Optional camera prop for the opening shot, photographed lens-on. `lens` is
   * the centre of the front glass as fractions of the image, and `glass` its
   * radius as a fraction of the image width. Without it the sequence opens on
   * the bare iris.
   */
  camera?: LensCamera;
}

const F_STOPS = ["16", "11", "8", "5.6", "4", "2.8"];
const SHUTTER = "1/250";
const ISO = "400";
const FRAMES = 36;
const BLADES = 8;

/**
 * "Through the lens": a scroll-driven camera sequence (desktop, motion allowed).
 *
 *   0. The section pins on a real camera, lens-on, lit like a studio backdrop.
 *      Scrolling pushes into the lens until the dark glass fills the screen.
 *   1. Inside the lens, an eight-blade aperture iris opens on the scene while
 *      the f-number readout steps from f/16 to f/2.8.
 *   2. A viewfinder HUD draws in: corner marks, thirds grid, focus box,
 *      exposure scale, distance scale, frame counter.
 *   3. Focus pull: the image sharpens from a heavy blur, the distance marker
 *      travels, the exposure needle settles on 0 and the focus box locks.
 *   4. The shutter fires (curtains + flash) and the counter drops 36 → 35.
 *   5. The frame settles into a print beside the copy.
 *
 * The DOM's resting layout IS the final state (print + copy), so phones,
 * reduced motion and no-JS get a composed, static section. The animation runs
 * from a computed full-bleed state back to that layout (FLIP).
 */
export function ThroughTheLens({ image, caption, href, camera }: ThroughTheLensProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.desktop, () => {
        const section = ref.current;
        if (!section) return;
        const q = gsap.utils.selector(section);
        const stage = q("[data-lens-stage]")[0] as HTMLElement;
        const photo = q("[data-lens-photo]")[0] as HTMLElement;
        const inner = q("[data-lens-inner]")[0] as HTMLElement;
        const blades = section.querySelector<SVGPathElement>("[data-lens-blades] path")!;
        const fstop = q("[data-hud-fstop]")[0] as HTMLElement;
        const frames = q("[data-hud-frames]") as HTMLElement[];
        const focusBox = q("[data-hud-focus]")[0] as HTMLElement;
        const needle = q("[data-hud-needle]")[0] as HTMLElement;
        const distance = q("[data-hud-distance]")[0] as HTMLElement;
        const zoom = q("[data-lens-camera-zoom]")[0] as HTMLElement | undefined;
        // Seconds of timeline given to the push into the camera's lens.
        const T0 = zoom && camera ? 3 : 0;

        // Geometry of the print inside the stage (offsets ignore transforms).
        const geo = { sw: 0, sh: 0, bw: 0, bh: 0, x: 0, y: 0, scale: 1, fill: 1 };
        const measure = () => {
          let left = 0;
          let top = 0;
          let node: HTMLElement | null = photo;
          while (node && node !== stage) {
            left += node.offsetLeft;
            top += node.offsetTop;
            node = node.offsetParent as HTMLElement | null;
          }
          geo.sw = stage.clientWidth;
          geo.sh = stage.clientHeight;
          geo.bw = photo.offsetWidth;
          geo.bh = photo.offsetHeight;
          geo.scale = Math.max(geo.sw / geo.bw, geo.sh / geo.bh) * 1.02;
          geo.x = geo.sw / 2 - (left + geo.bw / 2);
          geo.y = geo.sh / 2 - (top + geo.bh / 2);
          // Camera push-in: scale at which the lens glass covers the stage diagonal.
          if (zoom && camera) geo.fill = (Math.hypot(geo.sw, geo.sh) / 2 / (camera.glass * zoom.offsetWidth)) * 1.2;
        };
        measure();

        // Aperture: an octagonal opening plus the blade edges drawn as a pinwheel.
        const iris = { open: 0, turn: 0 };
        const drawIris = () => {
          const localMax = Math.hypot(geo.sw, geo.sh) / 2 / geo.scale / Math.cos(Math.PI / BLADES);
          const r = gsap.utils.interpolate(0.012, 1.08, iris.open) * localMax;
          if (iris.open >= 0.999) {
            photo.style.clipPath = "none";
          } else {
            const cx = geo.bw / 2;
            const cy = geo.bh / 2;
            const points: string[] = [];
            for (let k = 0; k < BLADES; k++) {
              const a = iris.turn + (k * Math.PI * 2) / BLADES;
              points.push(`${(cx + r * Math.cos(a)).toFixed(1)}px ${(cy + r * Math.sin(a)).toFixed(1)}px`);
            }
            photo.style.clipPath = `polygon(${points.join(",")})`;
          }
          // Blade edges in stage coordinates.
          const R = r * geo.scale;
          const scx = geo.sw / 2;
          const scy = geo.sh / 2;
          const far = Math.hypot(geo.sw, geo.sh);
          let d = "";
          for (let k = 0; k < BLADES; k++) {
            const a1 = iris.turn + (k * Math.PI * 2) / BLADES;
            const a2 = iris.turn + ((k + 1) * Math.PI * 2) / BLADES;
            const x1 = scx + R * Math.cos(a1);
            const y1 = scy + R * Math.sin(a1);
            const x2 = scx + R * Math.cos(a2);
            const y2 = scy + R * Math.sin(a2);
            const len = Math.hypot(x2 - x1, y2 - y1) || 1;
            d += `M${x1.toFixed(1)} ${y1.toFixed(1)}L${(x1 + ((x2 - x1) / len) * far).toFixed(1)} ${(y1 + ((y2 - y1) / len) * far).toFixed(1)}`;
          }
          blades.setAttribute("d", d);
          fstop.textContent = F_STOPS[Math.round(iris.open * (F_STOPS.length - 1))]!;
        };

        const focus = { value: 0 };
        const drawFocus = () => {
          const v = focus.value;
          inner.style.filter = v >= 0.999 ? "none" : `blur(${(1 - v) * 16}px)`;
          needle.style.transform = `translateX(${(1 - v) * -48}px)`;
          distance.style.transform = `translateX(${v * 100}%)`;
          focusBox.toggleAttribute("data-locked", v >= 0.97);
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: T0 ? "+=420%" : "+=280%",
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onRefresh: () => {
              measure();
              drawIris();
            },
          },
        });

        // Start state: full-bleed, closed iris, soft and zoomed.
        tl.set(q("[data-lens-copy] > *, [data-lens-caption]"), { autoAlpha: 0, y: 40 }, 0);

        // 0. Into the camera: a steady push towards the front glass.
        if (zoom && camera) {
          // Scale about the lens centre until the glass covers the stage diagonal
          // (geo.fill). The scale grows geometrically (fill^p), so every bit of scroll
          // magnifies by the same factor: a steady dolly-in, not a lurch at the end.
          // Written directly: nothing else animates this element, and the CSS
          // \`translate\` that centres the lens composes with it.
          const setScale = (value: number) => (zoom.style.transform = `scale(${value.toFixed(4)})`);
          const push = { p: 0 };
          tl.fromTo(q("[data-lens-camera]"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.9, ease: "power1.in" }, T0 - 0.9).fromTo(
            push,
            { p: 0 },
            { p: 1, duration: T0, onUpdate: () => setScale(Math.pow(geo.fill, push.p)) },
            0,
          );
          setScale(1);
        }

        tl.fromTo(q("[data-lens-intro]"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.6 }, T0 ? 0.1 : 0.4)
          // 1. Iris
          .fromTo(inner, { scale: 1.18 }, { scale: 1.04, duration: 5 }, T0)
          .fromTo(q("[data-lens-blades]"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4 }, T0 + 2.4)
          .fromTo(
            iris,
            { open: 0, turn: 0 },
            { open: 1, turn: Math.PI / 3, duration: 2.6, ease: "power1.inOut", onUpdate: drawIris },
            T0 + 0.2,
          )
          // 2. HUD
          .fromTo(q("[data-hud]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, T0 + 1.9)
          .fromTo(q("[data-hud-corner]"), { scale: 1.25 }, { scale: 1, duration: 0.8, ease: "power2.out" }, T0 + 1.9)
          // 3. Focus pull
          .fromTo(focus, { value: 0 }, { value: 1, duration: 1.8, ease: "power2.inOut", onUpdate: drawFocus }, T0 + 2.9)
          .fromTo(focusBox, { scale: 1.3 }, { scale: 1, duration: 1.8, ease: "power2.inOut" }, T0 + 2.9)
          // 4. Shutter
          .addLabel("shutter", T0 + 5)
          .to(q("[data-shutter]"), { scaleY: 1, duration: 0.22, ease: "power2.in" }, "shutter")
          .to(q("[data-shutter]"), { scaleY: 0, duration: 0.3, ease: "power2.out" }, "shutter+=0.24")
          .fromTo(q("[data-flash]"), { autoAlpha: 0 }, { autoAlpha: 0.75, duration: 0.05 }, "shutter+=0.22")
          .to(q("[data-flash]"), { autoAlpha: 0, duration: 0.5 }, "shutter+=0.27")
          // 5. Into a print
          .to(q("[data-hud]"), { autoAlpha: 0, duration: 0.5 }, T0 + 6)
          .fromTo(
            photo,
            {
              // Full-bleed: the print scaled up to cover the stage, centred.
              x: () => geo.x,
              y: () => geo.y,
              scale: () => geo.scale,
              rotate: 0,
              boxShadow: "0 0 0 0px rgb(238 230 216 / 0), 0 0px 0px 0px rgb(0 0 0 / 0)",
              immediateRender: true,
            },
            {
              x: 0,
              y: 0,
              scale: 1,
              rotate: -1.5,
              boxShadow: "0 0 0 10px rgb(238 230 216 / 1), 0 40px 80px -24px rgb(0 0 0 / 0.65)",
              duration: 2.2,
              ease: "power3.inOut",
            },
            T0 + 6.1,
          )
          .to(q("[data-lens-copy] > *"), { autoAlpha: 1, y: 0, stagger: 0.18, duration: 0.8, ease: "power2.out" }, T0 + 7.2)
          .to(q("[data-lens-caption]"), { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, T0 + 7.8)
          .to({}, { duration: 1.2 }); // hold before unpinning

        // Frame counter: one exposure once the shutter has fired.
        const shutterAt = tl.labels.shutter! + 0.22;
        tl.eventCallback("onUpdate", () => {
          const count = String(tl.time() >= shutterAt ? FRAMES - 1 : FRAMES);
          frames.forEach((el) => (el.textContent = count));
        });

        drawIris();
        drawFocus();

        return () => {
          if (zoom) zoom.style.transform = "";
          photo.style.clipPath = "";
          inner.style.filter = "";
        };
      });

      // Phones: the print arrives through an opening aperture, turning straight as the f-number steps down to f/2.8.
      mm.add(MOTION.phone, () => {
        const section = ref.current;
        if (!section) return;
        const q = gsap.utils.selector(section);
        const photo = q("[data-lens-photo]")[0] as HTMLElement;
        const image = q("[data-lens-inner] [data-photo] > img")[0];
        const fstop = q("[data-lens-fstop]")[0] as HTMLElement | undefined;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: photo,
            start: "top 92%",
            end: "center 45%",
            scrub: 0.6,
            onUpdate: (self) => {
              if (fstop) fstop.textContent = `f/${F_STOPS[Math.min(F_STOPS.length - 1, Math.floor(self.progress * F_STOPS.length))]}`;
            },
          },
        });
        tl.fromTo(
          photo,
          { clipPath: "circle(9% at 50% 50%)", rotation: 9, scale: 0.86 },
          { clipPath: "circle(75% at 50% 50%)", rotation: 0, scale: 1, duration: 1 },
          0,
        );
        if (image) tl.fromTo(image, { scale: 1.4 }, { scale: 1, duration: 1 }, 0);
        const revert = focusLines(q("#lens-title")[0] as HTMLElement, { start: "top 88%", end: "bottom 55%" });
        focusGroup(q("[data-lens-copy] > :not(h2)"), q("[data-lens-copy]")[0]!, { start: "top 85%", end: "bottom 60%" });
        return () => {
          revert();
          if (fstop) fstop.textContent = "f/2.8";
        };
      });
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      data-lens-section=""
      aria-labelledby="lens-title"
      className="relative overflow-hidden border-t border-line bg-background"
    >
      <div data-lens-stage="" className="relative lg:h-[100svh]">
        <div className="shell grid items-center gap-12 py-24 sm:py-32 lg:h-full lg:grid-cols-12 lg:py-0">
          <figure className="mx-auto w-full max-w-md px-3 sm:px-0 lg:col-span-5 lg:col-start-2 lg:w-[min(100%,calc((100svh-13rem)*0.8))] lg:max-w-none">
            <div
              data-lens-photo=""
              className="relative z-10 aspect-[4/5] -rotate-[1.5deg] overflow-hidden shadow-[0_0_0_10px_var(--ivory),0_40px_80px_-24px_rgb(0_0_0/0.65)] will-change-transform"
            >
              <div data-lens-inner="" className="absolute inset-0">
                <Photo image={image} sizes="(min-width: 1024px) 100vw, 90vw" layout="fill" label="none" />
              </div>
            </div>
            <figcaption
              data-lens-caption=""
              className="mt-8 flex flex-wrap gap-x-4 gap-y-1 font-sans text-xs text-muted-foreground tabular-nums"
            >
              <span className="text-foreground">{caption}</span>
              <span>
                <span data-lens-fstop="">f/2.8</span> · {SHUTTER} · ISO {ISO}
              </span>
              {image.stock ? <span className="uppercase tracking-[0.14em]">Temporary stock</span> : null}
            </figcaption>
          </figure>

          <div data-lens-copy="" className="relative z-0 lg:col-span-5 lg:col-start-8">
            <p className="font-sans text-sm text-brand">Through the lens</p>
            <h2 id="lens-title" className="mt-5 font-display text-display-md">
              Every frame is composed before it&rsquo;s captured.
            </h2>
            <p className="mt-6 max-w-md font-sans text-lg leading-relaxed text-muted-foreground">
              Light, distance and timing are decided long before the shutter. That patience is the difference between a picture and a scene.
            </p>
            <Link href={href} className="link-underline mt-8 inline-block font-sans text-sm text-brand">
              See the full story
            </Link>
          </div>
        </div>

        {/* ——— Motion-only layers (desktop): invisible unless the sequence runs. ——— */}

        {/* Aperture blade edges */}
        <svg data-lens-blades="" aria-hidden="true" className="pointer-events-none invisible absolute inset-0 z-20 size-full">
          <path fill="none" stroke="rgb(238 230 216 / 0.14)" strokeWidth="1" />
        </svg>

        {/* Opening shot: a real camera, lens-on. The push-in is scaled about the lens centre. */}
        {camera ? (
          <div
            data-lens-camera=""
            aria-hidden="true"
            className="pointer-events-none invisible absolute inset-0 hidden lg:block z-[25] overflow-hidden bg-background"
          >
            <CameraPlate camera={camera} />
          </div>
        ) : null}

        {/* Intro label */}
        <div
          data-lens-intro=""
          aria-hidden="true"
          className="pointer-events-none invisible absolute inset-x-0 bottom-[9%] z-[26] text-center"
        >
          <p className="font-sans text-xs tracking-[0.4em] text-muted-foreground uppercase">Through the lens</p>
          <p className="mt-3 font-sans text-[11px] tracking-[0.2em] text-muted-foreground/60 uppercase">Scroll to look closer</p>
        </div>

        <ViewfinderHud />

        {/* Shutter curtains and flash */}
        <div
          data-shutter=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-40 h-1/2 origin-top scale-y-0 bg-black"
        />
        <div
          data-shutter=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-1/2 origin-bottom scale-y-0 bg-black"
        />
        <div data-flash="" aria-hidden="true" className="pointer-events-none invisible absolute inset-0 z-40 bg-white" />
      </div>
    </section>
  );
}

/** Camera viewfinder overlay. Decorative; driven entirely by the timeline above. */
function ViewfinderHud() {
  const corner = "absolute size-9 border-[var(--ivory)]/80";
  return (
    <div
      data-hud=""
      aria-hidden="true"
      className="pointer-events-none invisible absolute inset-0 z-30 font-sans text-[11px] tracking-[0.12em] text-[var(--ivory)]/85 uppercase tabular-nums"
    >
      {/* soft vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(0_0_0/0.45))]" />

      {/* thirds grid */}
      <div className="absolute inset-[7%_5%]">
        <span className="absolute inset-y-0 left-1/3 w-px bg-[var(--ivory)]/12" />
        <span className="absolute inset-y-0 left-2/3 w-px bg-[var(--ivory)]/12" />
        <span className="absolute inset-x-0 top-1/3 h-px bg-[var(--ivory)]/12" />
        <span className="absolute inset-x-0 top-2/3 h-px bg-[var(--ivory)]/12" />
      </div>

      {/* frame corners */}
      <div className="absolute inset-[7%_5%]">
        <span data-hud-corner="" className={`${corner} top-0 left-0 origin-top-left border-t border-l`} />
        <span data-hud-corner="" className={`${corner} top-0 right-0 origin-top-right border-t border-r`} />
        <span data-hud-corner="" className={`${corner} bottom-0 left-0 origin-bottom-left border-b border-l`} />
        <span data-hud-corner="" className={`${corner} right-0 bottom-0 origin-bottom-right border-r border-b`} />
      </div>

      {/* top readouts */}
      <div className="absolute inset-x-[5%] top-[calc(7%+1.25rem)] flex items-center justify-between px-12">
        <div className="flex items-center gap-4">
          <span className="border border-current px-1.5 py-0.5">RAW</span>
          <span>AF-S</span>
          <span>35mm</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="relative h-2.5 w-5 border border-current after:absolute after:top-1/2 after:-right-[3px] after:h-1 after:w-[2px] after:-translate-y-1/2 after:bg-current">
              <span className="absolute inset-[1px] right-[30%] bg-current" />
            </span>
          </span>
          <span>
            [<span data-hud-frames="">{FRAMES}</span>]
          </span>
        </div>
      </div>

      {/* focus box */}
      <div
        data-hud-focus=""
        className="group/focus absolute top-1/2 left-1/2 h-24 w-36 -translate-x-1/2 -translate-y-1/2 text-[var(--ivory)]/85 transition-colors duration-300 data-[locked]:text-brand"
      >
        <span className="absolute top-0 left-0 size-4 border-t border-l border-current" />
        <span className="absolute top-0 right-0 size-4 border-t border-r border-current" />
        <span className="absolute bottom-0 left-0 size-4 border-b border-l border-current" />
        <span className="absolute right-0 bottom-0 size-4 border-r border-b border-current" />
        <span className="absolute top-1/2 left-1/2 size-1 -translate-1/2 rounded-full bg-current" />
        <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap opacity-0 transition-opacity duration-300 group-data-[locked]/focus:opacity-100">
          ● AF lock
        </span>
      </div>

      {/* distance scale */}
      <div className="absolute bottom-[calc(7%+4.25rem)] left-1/2 w-72 -translate-x-1/2">
        <div className="flex justify-between text-[10px] text-[var(--ivory)]/60">
          <span>∞</span>
          <span>10</span>
          <span>5</span>
          <span>3</span>
          <span>2</span>
          <span>1.5m</span>
        </div>
        <div className="relative mt-1.5 h-px bg-[var(--ivory)]/30">
          <div className="absolute inset-y-0 right-[38%] left-0">
            <span data-hud-distance="" className="absolute -top-1 left-0 block h-[9px] w-px bg-brand" />
          </div>
        </div>
      </div>

      {/* bottom bar */}
      <div className="absolute inset-x-[5%] bottom-[calc(7%+1.25rem)] flex items-end justify-between px-12">
        <div className="flex items-baseline gap-6">
          <span className="text-sm">{SHUTTER}</span>
          <span className="text-sm">
            F<span data-hud-fstop="">{F_STOPS[0]}</span>
          </span>
          <span>ISO {ISO}</span>
        </div>
        {/* exposure meter */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-end gap-[7px]">
            {Array.from({ length: 13 }, (_, i) => (
              <span key={i} className={i % 3 === 0 ? "h-2 w-px bg-current" : "h-1 w-px bg-current/60"} />
            ))}
          </div>
          <div className="relative h-2 w-full">
            <span
              data-hud-needle=""
              className="absolute top-0 left-1/2 block size-0 -translate-x-1/2 border-x-[4px] border-b-[6px] border-x-transparent border-b-brand"
            />
          </div>
          <div className="flex w-full justify-between text-[9px] text-[var(--ivory)]/60">
            <span>−2</span>
            <span>0</span>
            <span>+2</span>
          </div>
        </div>
        <span className="text-sm">
          [<span data-hud-frames="">{FRAMES}</span>]
        </span>
      </div>
    </div>
  );
}
