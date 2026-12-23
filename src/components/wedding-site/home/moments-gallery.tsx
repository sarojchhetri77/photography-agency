"use client";

import { useRef } from "react";
import { LightboxGroup, LightboxTrigger } from "@/components/shared/lightbox";
import { Photo } from "@/components/shared/photo";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/media";

/**
 * Three-column editorial wall. Columns drift at different speeds on scroll
 * (tablet and up), which gives depth without moving individual photographs.
 */
export function MomentsGallery({ images }: { images: MediaAsset[] }) {
  const root = useRef<HTMLDivElement>(null);
  const columns: MediaAsset[][] = [[], [], []];
  images.forEach((image, index) => columns[index % 3]!.push(image));
  const indexOf = new Map(images.map((image, index) => [image.id, index]));

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.tablet, () => {
        const speeds = [-6, 10, -2];
        gsap.utils.toArray<HTMLElement>("[data-column]").forEach((column, i) => {
          gsap.fromTo(
            column,
            { yPercent: -(speeds[i] ?? 0) },
            {
              yPercent: speeds[i] ?? 0,
              ease: "none",
              scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section className="section-y overflow-hidden" aria-labelledby="moments-title">
      <div className="shell">
        <div className="mx-auto mb-16 max-w-xl text-center sm:mb-24">
          <h2 id="moments-title" className="font-display text-display-lg italic font-light">
            The in-between
          </h2>
          <p className="mt-6 font-sans text-muted-foreground">
            The glances, the laughter, the grandmother on the dance floor. Most of what we photograph is never on a shot list.
          </p>
        </div>
        <LightboxGroup images={images} label="Wedding moments">
          <div ref={root} className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:gap-10">
            {columns.map((column, c) => (
              <div key={c} data-column className={cn("space-y-3 sm:space-y-6 lg:space-y-10", c === 1 && "md:pt-24", c === 2 && "hidden md:block md:pt-10")}>
                {column.map((image) => (
                  <LightboxTrigger key={image.id} index={indexOf.get(image.id) ?? 0} className="overflow-hidden">
                    <Photo
                      image={image}
                      sizes="(min-width: 768px) 30vw, 50vw"
                      label="none"
                      className="transition-transform duration-[1.2s] ease-cinema group-hover/lb:scale-[1.03]"
                    />
                  </LightboxTrigger>
                ))}
              </div>
            ))}
          </div>
        </LightboxGroup>
      </div>
    </section>
  );
}
