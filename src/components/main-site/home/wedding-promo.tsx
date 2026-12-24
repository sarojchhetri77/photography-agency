"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { ScrollFocus } from "@/components/animations/scroll-focus";
import { Photo } from "@/components/shared/photo";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import type { MediaAsset } from "@/types/media";

/**
 * A tonal break into the wedding palette, set like an album page.
 *
 * As it scrolls in, the ivory page opens out from the dark one (an inset that
 * widens to full bleed), the headline pulls into focus, and three photographs
 * sit at different depths: the large frame opens from an inset while the two
 * smaller ones drift past at their own speeds. Static for reduced motion.
 */
export function WeddingPromo({ images }: { images: [MediaAsset, MediaAsset, MediaAsset] }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        gsap.fromTo(
          "[data-promo-page]",
          { clipPath: "inset(7% 5% 0% 5%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: ref.current, start: "top bottom", end: "top 20%", scrub: true },
          },
        );
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="bg-background" aria-labelledby="wedding-promo-title">
      <div
        data-promo-page=""
        className="overflow-hidden bg-[#eeede8] text-[#2b2623] [--brand:#6b5140] [--muted-foreground:#6b635b] [--line:rgb(43_38_35/0.14)]"
      >
        <ScrollFocus className="shell section-y grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p data-sf-item="" className="font-sans text-xs tracking-[0.18em] text-[#736050] uppercase">
              Saki Weddings
            </p>
            <h2 id="wedding-promo-title" data-sf-lines="" className="mt-6 font-display text-display-lg">
              Weddings have a home of their own
            </h2>
            <p data-sf-item="" className="mt-8 max-w-md font-sans text-lg leading-relaxed text-[#5a4636]">
              Saki Weddings is where our wedding stories, pre-wedding sessions and films live. The same eye, at a gentler pace, for couples
              marrying across Europe and further afield.
            </p>
            <div data-sf-item="" className="mt-10">
              <Link
                href="/weddings"
                className="group inline-flex min-h-12 items-center gap-3 bg-[#2b2623] px-7 font-sans text-sm text-[#eeede8] transition-colors duration-300 hover:bg-[#6b5140]"
              >
                Visit Saki Weddings
                <ArrowUpRight className="size-4 transition-transform duration-500 ease-cinema group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>

          {/* Three frames at three depths. */}
          <div className="relative aspect-square lg:col-span-7 lg:col-start-6 lg:aspect-[6/5]">
            <div data-sf-drift="4" className="absolute top-[8%] left-0 w-[56%]">
              <div data-sf-frame="" className="relative aspect-[4/5] overflow-hidden">
                <Photo image={images[1]} sizes="(min-width: 1024px) 32vw, 56vw" layout="fill" label="minimal" />
              </div>
            </div>
            <div data-sf-drift="16" className="absolute top-0 right-0 w-[40%]">
              <div className="relative aspect-[3/2] overflow-hidden">
                <Photo image={images[0]} sizes="(min-width: 1024px) 24vw, 40vw" layout="fill" label="none" />
              </div>
            </div>
            <div data-sf-drift="-10" className="absolute right-[6%] bottom-0 w-[34%]">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Photo image={images[2]} sizes="(min-width: 1024px) 20vw, 34vw" layout="fill" label="none" />
              </div>
            </div>
          </div>
        </ScrollFocus>
      </div>
    </section>
  );
}
