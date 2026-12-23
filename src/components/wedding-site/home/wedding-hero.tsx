"use client";

import Link from "next/link";
import { useRef } from "react";
import { Photo } from "@/components/shared/photo";
import { MOTION, SplitText, gsap, useGSAP } from "@/lib/gsap";
import type { MediaAsset } from "@/types/media";

interface WeddingHeroProps {
  image: MediaAsset;
  headline: string;
  subline: string;
  credit: { label: string; href: string };
}

/** Slow, soft opening: the photograph settles from a gentle zoom while the headline rises. */
export function WeddingHero({ image, headline, subline, credit }: WeddingHeroProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const photo = el.querySelector<HTMLElement>("[data-photo] > *");
      const heading = el.querySelector<HTMLElement>("h1");
      const meta = el.querySelectorAll<HTMLElement>("[data-hero-meta]");
      const release = () => el.querySelectorAll("[data-hero-await]").forEach((n) => n.removeAttribute("data-hero-await"));
      const mm = gsap.matchMedia();

      mm.add(MOTION.reduced, release);
      mm.add(MOTION.ok, () => {
        const split = heading ? SplitText.create(heading, { type: "lines", mask: "lines" }) : null;
        gsap.set("[data-hero-frame]", { autoAlpha: 0 });
        if (photo) gsap.set(photo, { scale: 1.14 });
        if (split) gsap.set(split.lines, { yPercent: 110 });
        gsap.set(meta, { autoAlpha: 0, y: 12 });
        release();

        const tl = gsap.timeline({ delay: 0.1 });
        tl.to("[data-hero-frame]", { autoAlpha: 1, duration: 1.6, ease: "power2.out" })
          .to(photo, { scale: 1, duration: 3.2, ease: "power2.out" }, 0);
        if (split) tl.to(split.lines, { yPercent: 0, duration: 1.4, stagger: 0.14, ease: "expo.out" }, 0.7);
        tl.to(meta, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.12 }, 1.3);

        gsap.to(photo, {
          yPercent: 12,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
        return () => split?.revert();
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-[100svh] min-h-[620px] overflow-hidden bg-[#2a211b]" aria-labelledby="wedding-hero-title">
      <div data-hero-frame data-hero-await className="absolute inset-0">
        <Photo image={image} sizes="100vw" preload layout="fill" label="minimal" labelPosition="top-right" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#2a211b]/80 via-[#2a211b]/15 to-[#2a211b]/25" />
      </div>
      <div className="shell relative flex h-full flex-col items-center justify-end pb-[max(3rem,env(safe-area-inset-bottom))] text-center text-[#fbf7f0] sm:pb-20">
        <h1 id="wedding-hero-title" data-split data-hero-await className="max-w-[15ch] font-display text-display-xl italic font-light">
          {headline}
        </h1>
        <p data-hero-meta data-hero-await className="mt-8 max-w-md font-sans text-base text-[#fbf7f0]/85 sm:text-lg">
          {subline}
        </p>
        <div className="mt-10 flex flex-col items-center gap-5 font-sans sm:flex-row sm:gap-10">
          <Link
            data-hero-meta
            data-hero-await
            href="/weddings/enquire"
            className="inline-flex min-h-12 items-center border border-[#fbf7f0]/80 px-8 text-sm transition-colors duration-300 hover:bg-[#fbf7f0] hover:text-[#3a2c22]"
          >
            Check your date
          </Link>
          <Link data-hero-meta data-hero-await href={credit.href} className="link-underline text-sm text-[#fbf7f0]/80">
            {credit.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
