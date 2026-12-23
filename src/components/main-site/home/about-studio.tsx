import Link from "next/link";
import { ParallaxFrame } from "@/components/animations/parallax";
import { Photo } from "@/components/shared/photo";
import type { MediaAsset } from "@/types/media";

export function AboutStudio({ image, city }: { image: MediaAsset; city: string }) {
  return (
    <section className="section-y-sm" aria-labelledby="studio-title">
      <div className="shell grid items-end gap-12 lg:grid-cols-12 lg:gap-10">
        <ParallaxFrame className="aspect-[4/5] lg:col-span-6" speed={7}>
          <Photo image={image} sizes="(min-width: 1024px) 45vw, 100vw" layout="fill" />
        </ParallaxFrame>
        <div className="lg:col-span-5 lg:col-start-8 lg:pb-10">
          <h2 id="studio-title" className="font-display text-display-md">
            A small crew, based in {city}, working wherever the story is
          </h2>
          <div className="mt-8 space-y-5 font-sans text-lg leading-relaxed text-muted-foreground">
            <p>
              Photographers, a producer and a retoucher who work as one crew, for magazines, brands, hotels and
              families.
            </p>
            <p>
              We keep the team small on purpose. The people you meet on the first call are the people on set, and the
              people who deliver the final edit.
            </p>
          </div>
          <Link href="/about" className="link-underline mt-10 inline-block font-sans text-sm text-brand">
            Meet the studio
          </Link>
        </div>
      </div>
    </section>
  );
}
