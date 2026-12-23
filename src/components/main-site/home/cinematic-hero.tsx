"use client";

import Link from "next/link";
import { useRef } from "react";
import { Photo } from "@/components/shared/photo";
import { MOTION, SplitText, gsap, useGSAP } from "@/lib/gsap";
import type { MediaAsset } from "@/types/media";

interface CinematicHeroProps {
  image: MediaAsset;
  lines: [string, string];
  intro: string;
  credit: { label: string; href: string };
}

/**
 * The agency's signature moment: the frame opens from a widescreen slit like
 * a projector warming up, the headline rises line by line, then the image
 * drifts and dims as you scroll away.
 */
export function CinematicHero({ image, lines, intro, credit }: CinematicHeroProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const frame = el.querySelector<HTMLElement>("[data-hero-frame]");
      const photo = el.querySelector<HTMLElement>("[data-photo] > *");
      const heading = el.querySelector<HTMLElement>("h1");
      const meta = el.querySelectorAll<HTMLElement>("[data-hero-meta]");
      const release = () => el.querySelectorAll("[data-hero-await]").forEach((n) => n.removeAttribute("data-hero-await"));

      const mm = gsap.matchMedia();

      mm.add(MOTION.reduced, () => {
        release();
      });

      mm.add(MOTION.ok, () => {
        const split = heading ? SplitText.create(heading, { type: "lines", mask: "lines" }) : null;
        gsap.set(frame, { clipPath: "inset(41% 0% 41% 0%)" });
        if (photo) gsap.set(photo, { scale: 1.28 });
        if (split) gsap.set(split.lines, { yPercent: 115 });
        gsap.set(meta, { autoAlpha: 0, y: 14 });
        release();

        const tl = gsap.timeline({ delay: 0.15 });
        tl.to(frame, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.9, ease: "expo.inOut" })
          .to(photo, { scale: 1.06, duration: 2.6, ease: "expo.out" }, 0.2);
        if (split) tl.to(split.lines, { yPercent: 0, duration: 1.3, stagger: 0.12, ease: "expo.out" }, 1.15);
        tl.to(meta, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1 }, 1.6);

        // Scroll-out: image drifts down and the copy lifts away.
        const scrollOut = gsap.timeline({
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
        scrollOut
          .to(photo, { yPercent: 14, scale: 1.14, ease: "none" }, 0)
          .to("[data-hero-copy]", { yPercent: -30, autoAlpha: 0, ease: "none" }, 0)
          .to("[data-hero-shade]", { opacity: 0.75, ease: "none" }, 0);

        return () => split?.revert();
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-[100svh] min-h-[600px] overflow-hidden bg-[#0d0c0b]" aria-labelledby="hero-title">
      <div data-hero-frame data-hero-await className="absolute inset-0">
        <Photo image={image} sizes="100vw" preload layout="fill" label="minimal" labelPosition="top-right" />
        <div data-hero-shade aria-hidden="true" className="absolute inset-0 bg-black opacity-25" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
      </div>

      <div data-hero-copy className="shell relative flex h-full flex-col justify-end pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:pb-14">
        <h1 id="hero-title" data-split data-hero-await className="font-display text-display-xl text-[#f3ecdf]">
          <span className="block">{lines[0]}</span>
          <span className="block sm:pl-[0.9em]">{lines[1]}</span>
        </h1>
        <div className="mt-8 flex flex-col gap-6 font-sans sm:mt-10 sm:flex-row sm:items-end sm:justify-between">
          <p data-hero-meta data-hero-await className="max-w-md text-base text-[#e6ddcf]/85 sm:text-lg">
            {intro}
          </p>
          <Link
            data-hero-meta
            data-hero-await
            href={credit.href}
            className="link-underline self-start text-sm text-[#e6ddcf]/75 hover:text-[#f3ecdf] sm:self-auto"
          >
            {credit.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
