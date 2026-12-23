"use client";

import Link from "next/link";
import { useRef } from "react";
import { Photo } from "@/components/shared/photo";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import type { MediaAsset } from "@/types/media";

/**
 * A tonal break into the wedding palette. On large screens three frames sit
 * stacked in perspective and fan apart in 3D as the section scrolls through.
 */
export function WeddingPromo({ images }: { images: [MediaAsset, MediaAsset, MediaAsset] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.desktop, () => {
        const [left, right, center] = gsap.utils.toArray<HTMLElement>("[data-stack-card]");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: "[data-stack]", start: "top 85%", end: "bottom 30%", scrub: 1 },
        });
        tl.fromTo(left!, { xPercent: 40, rotateY: 0, z: -120 }, { xPercent: -18, rotateY: 22, z: -60, ease: "none" }, 0)
          .fromTo(right!, { xPercent: -40, rotateY: 0, z: -120 }, { xPercent: 18, rotateY: -22, z: -60, ease: "none" }, 0)
          .fromTo(center!, { z: -40, yPercent: 6 }, { z: 60, yPercent: -4, ease: "none" }, 0);
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="overflow-hidden bg-[#f5efe4] text-[#3a2c22] [--brand:#6b5140] [--muted-foreground:#736050]"
      aria-labelledby="wedding-promo-title"
    >
      <div className="shell section-y grid items-center gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="wedding-promo-title" className="font-display text-display-lg">
            Weddings have a home of their own
          </h2>
          <p className="mt-8 max-w-md font-sans text-lg leading-relaxed text-[#5a4636]">
            Vesper Weddings is where our wedding stories, pre-wedding sessions and films live. The same eye, at a gentler
            pace, for couples marrying across Europe and further afield.
          </p>
          <Link
            href="/weddings"
            className="mt-10 inline-flex min-h-12 items-center border border-[#3a2c22] px-7 font-sans text-sm transition-colors duration-300 hover:bg-[#3a2c22] hover:text-[#f5efe4]"
          >
            Visit Vesper Weddings
          </Link>
        </div>

        <div data-stack className="relative lg:col-span-7 [perspective:1600px]">
          <div className="relative mx-auto grid w-full max-w-2xl grid-cols-3 items-center gap-3 [transform-style:preserve-3d] lg:block lg:aspect-[5/4]">
            <div data-stack-card className="lg:absolute lg:top-[12%] lg:left-[6%] lg:w-[38%] [transform-style:preserve-3d]">
              <Photo image={images[0]} sizes="(min-width: 1024px) 18vw, 30vw" label="none" className="shadow-2xl shadow-black/20" />
            </div>
            <div data-stack-card className="lg:absolute lg:top-[12%] lg:right-[6%] lg:w-[38%] [transform-style:preserve-3d]">
              <Photo image={images[2]} sizes="(min-width: 1024px) 18vw, 30vw" label="none" className="shadow-2xl shadow-black/20" />
            </div>
            <div data-stack-card className="col-start-2 row-start-1 lg:absolute lg:top-0 lg:left-[29%] lg:w-[42%]">
              <Photo image={images[1]} sizes="(min-width: 1024px) 20vw, 30vw" label="minimal" className="shadow-2xl shadow-black/30" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
