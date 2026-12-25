"use client";

import Link from "next/link";
import { useRef } from "react";
import { SplitReveal } from "@/components/animations/split-reveal";
import { Photo } from "@/components/shared/photo";
import { STRIP, edgeNumber, type Roll } from "@/features/portfolio/roll";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { ContactStrip } from "./contact-strip";
import { developStrip } from "./develop-strips";

interface RollOpeningProps {
  title: string;
  category: { name: string; href: string };
  facts: Array<{ label: string; value: string }>;
  roll: Roll;
}

/** How far left the double-width strip slides to centre frame `index`, stopping at either end of the film. */
function slideTo(index: number) {
  const gutter = "clamp(1.25rem, 4vw, 4rem)"; // the shell's
  const centre = (((index + 0.5) / STRIP) * 200).toFixed(2);
  return `clamp(0px, ${centre}vw + ${gutter} - 50vw, 100vw + 2 * ${gutter})`;
}

/**
 * A project page opens on its strip from the light table, and the select is
 * enlarged from it.
 *
 * Motion allowed (every screen size): the stage pins and scrolling lifts the
 * ringed frame out of the strip and prints it up to the full width of the
 * page, while the title and the rest of the strip fall away. Reduced motion
 * and no-JS: title, strip, then the select at full width, in normal flow.
 */
export function RollOpening({ title, category, facts, roll }: RollOpeningProps) {
  const ref = useRef<HTMLElement>(null);
  const cover = roll.frames[roll.select]!;

  useGSAP(
    () => {
      const section = ref.current;
      if (!section) return;
      const mm = gsap.matchMedia();

      mm.add(MOTION.ok, () => {
        const q = gsap.utils.selector(section);
        const plate = q("[data-plate]")[0] as HTMLElement;
        const cell = q("[data-select]")[0] as HTMLElement;
        const strip = q("[data-strip]")[0] as HTMLElement;
        const ease = gsap.parseEase("power2.inOut");
        const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

        // The frame in the strip (x, y, w, h) and the finished print (W wide, P tall, at top T), in section px.
        const g = { x: 0, y: 0, w: 1, h: 1, W: 1, P: 1, T: 0 };

        const measure = () => {
          const H = section.clientHeight;
          g.W = section.clientWidth;
          // offset* ignore the transforms being scrubbed on the copy and strip.
          g.x = 0;
          g.y = 0;
          for (let el: HTMLElement | null = cell; el && el !== section; el = el.offsetParent as HTMLElement | null) {
            g.x += el.offsetLeft;
            g.y += el.offsetTop;
          }
          g.w = cell.offsetWidth;
          g.h = cell.offsetHeight;
          // Full width at its own proportions; never taller than the stage, never a thin band on a tall phone.
          g.P = Math.max(Math.min(H, (g.W * cover.height) / cover.width), H * 0.62);
          g.T = (H - g.P) / 2;
          Object.assign(plate.style, { width: `${g.W}px`, height: `${g.P}px`, top: `${g.T}px` });
        };

        // The plate is the finished print, scaled down and clipped to the frame it is growing from.
        const render = (progress: number) => {
          const e = ease(gsap.utils.clamp(0, 1, (progress - 0.05) / 0.8));
          const x = lerp(g.x, 0, e);
          const y = lerp(g.y, g.T, e);
          const w = lerp(g.w, g.W, e);
          const h = lerp(g.h, g.P, e);
          const s = Math.max(w / g.W, h / g.P);
          const insetX = Math.max(0, (g.W - w / s) / 2);
          const insetY = Math.max(0, (g.P - h / s) / 2);
          const tx = x + w / 2 - (g.W * s) / 2;
          const ty = y + h / 2 - (g.P * s) / 2 - g.T;
          plate.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${s.toFixed(5)})`;
          plate.style.clipPath = `inset(${insetY.toFixed(2)}px ${insetX.toFixed(2)}px)`;
          // Until the scroll starts, the strip's own frame stands in its place.
          plate.style.visibility = progress > 0.002 ? "visible" : "hidden";
        };

        measure();
        render(0);

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "+=120%",
              pin: true,
              scrub: true,
              onRefresh: (self) => {
                measure();
                render(self.progress);
              },
              onUpdate: (self) => render(self.progress),
            },
          })
          .to(q("[data-open-copy]"), { y: -56, autoAlpha: 0, duration: 0.36 }, 0)
          .to(q("[data-open-strip]"), { autoAlpha: 0, duration: 0.34 }, 0.05)
          .to({}, { duration: 0.61 }, 0.39);

        gsap.from(q("[data-open-fact]"), { opacity: 0, y: 14, duration: 0.9, stagger: 0.08, delay: 0.45 });
        developStrip(strip, { trigger: section, start: "top bottom", delay: 0.5 });

        return () => plate.removeAttribute("style");
      });
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id={`frame-${edgeNumber(roll, roll.select)}`}
      aria-labelledby="project-title"
      className="relative scroll-mt-0 live:h-[100svh] live:min-h-[640px] live:overflow-hidden"
    >
      <div className="shell flex flex-col pt-28 sm:pt-32 live:h-full live:justify-between live:pb-[clamp(2.5rem,8svh,5.5rem)]">
        <div data-open-copy="">
          <p className="font-sans text-sm text-muted-foreground">
            <Link href={category.href} className="link-underline">
              {category.name}
            </Link>
          </p>
          <SplitReveal className="mt-5">
            <h1
              id="project-title"
              className="max-w-[14ch] font-display text-[clamp(2.75rem,min(9.5vw,15svh),9.5rem)] leading-[0.92] tracking-[-0.03em]"
            >
              {title}
            </h1>
          </SplitReveal>
          <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-4 font-sans text-sm sm:mt-10 sm:gap-x-16">
            {facts.map((fact) => (
              <div key={fact.label} data-open-fact="">
                <dt className="text-muted-foreground">{fact.label}</dt>
                <dd className="mt-1">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Phones and tablets: the film runs off the screen at twice its width, slid along so the select is in view. */}
        <div
          data-open-strip=""
          className="mt-14 live:mt-10 live:max-lg:ml-[calc(var(--slide)*-1)] live:max-lg:w-[200vw]"
          style={{ "--slide": slideTo(roll.select) } as React.CSSProperties}
        >
          <ContactStrip roll={roll} sizes="(min-width: 1024px) 16vw, 34vw" />
        </div>
      </div>

      {/* The enlargement (staged), or the same photograph in flow below the strip. */}
      <div
        data-plate=""
        aria-hidden="true"
        className="invisible absolute top-0 left-0 z-[2] hidden origin-top-left overflow-hidden will-change-transform live:block"
      >
        <Photo image={cover} sizes="100vw" preload layout="fill" labelPosition="top-right" />
      </div>
      <figure className="mt-14 live:hidden">
        <Photo image={cover} sizes="100vw" />
      </figure>
    </section>
  );
}
