import Link from "next/link";
import { ScrollFocus } from "@/components/animations/scroll-focus";
import { Photo } from "@/components/shared/photo";
import type { MediaAsset } from "@/types/media";

/**
 * The crew. The photograph's frame opens from an inset as it rises (the image
 * settling from a zoom, the whole frame drifting a little slower than the
 * page); the heading and copy pull into focus beside it.
 */
export function AboutStudio({ image, city }: { image: MediaAsset; city: string }) {
  return (
    <section className="section-y-sm" aria-labelledby="studio-title">
      <ScrollFocus className="shell grid items-end gap-12 lg:grid-cols-12 lg:gap-10">
        <figure data-sf-drift="4" className="lg:col-span-6">
          <div data-sf-frame="" className="relative aspect-[4/5] overflow-hidden">
            <Photo image={image} sizes="(min-width: 1024px) 45vw, 100vw" layout="fill" />
          </div>
          <figcaption data-sf-item="" className="mt-3 flex justify-between font-sans text-xs text-muted-foreground">
            <span>The studio, {city}</span>
            <span className="tabular-nums">f/2 · 1/125 · ISO 400</span>
          </figcaption>
        </figure>

        <div className="lg:col-span-5 lg:col-start-8 lg:pb-16">
          <h2 id="studio-title" data-sf-lines="" className="font-display text-display-md">
            A small crew, based in {city}, working wherever the story is
          </h2>
          <div data-sf-group="" className="mt-8 space-y-5 font-sans text-lg leading-relaxed text-muted-foreground">
            <p data-sf-focus="">
              Photographers, a producer and a retoucher who work as one crew, for magazines, brands, hotels and families.
            </p>
            <p data-sf-focus="">
              We keep the team small on purpose. The people you meet on the first call are the people on set, and the
              people who deliver the final edit.
            </p>
          </div>
          <Link data-sf-item="" href="/about" className="link-underline mt-10 inline-block font-sans text-sm text-brand">
            Meet the studio
          </Link>
        </div>
      </ScrollFocus>
    </section>
  );
}
