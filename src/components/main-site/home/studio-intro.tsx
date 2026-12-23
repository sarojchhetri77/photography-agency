import Link from "next/link";
import { Parallax } from "@/components/animations/parallax";
import { RevealImage } from "@/components/animations/reveal-image";
import { SplitReveal } from "@/components/animations/split-reveal";
import { Photo } from "@/components/shared/photo";
import type { MediaAsset } from "@/types/media";

export function StudioIntro({ tall, wide }: { tall: MediaAsset; wide: MediaAsset }) {
  return (
    <section className="section-y" aria-labelledby="intro-title">
      <div className="shell grid gap-y-14 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-7 lg:col-start-2 lg:pt-16">
          <h2 id="intro-title" className="sr-only">
            About the studio
          </h2>
          <SplitReveal>
            <p className="font-display text-display-sm text-balance">
              We are a small studio of photographers and producers. Every commission gets treated like a short film:
              a treatment, a cast, a location and a light worth waiting for. Then we make the photographs and get out
              of the way.
            </p>
          </SplitReveal>
          <Link href="/about" className="link-underline mt-10 inline-block font-sans text-sm text-brand">
            About the studio
          </Link>
        </div>

        <Parallax speed={8} className="lg:col-span-3 lg:col-start-10 lg:-mt-10">
          <RevealImage>
            <Photo image={tall} sizes="(min-width: 1024px) 22vw, 70vw" className="ml-auto w-[70%] sm:w-1/2 lg:w-full" />
          </RevealImage>
        </Parallax>

        <div className="lg:col-span-5 lg:col-start-3 lg:mt-4">
          <RevealImage direction="right">
            <Photo image={wide} sizes="(min-width: 1024px) 40vw, 90vw" className="w-[88%] lg:w-full" />
          </RevealImage>
          <p className="mt-3 font-sans text-xs text-muted-foreground">{wide.caption ?? wide.alt}</p>
        </div>
      </div>
    </section>
  );
}
