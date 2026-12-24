import Link from "next/link";
import { ParallaxFrame } from "@/components/animations/parallax";
import { Stagger } from "@/components/animations/stagger";
import { Photo } from "@/components/shared/photo";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { WeddingPackage } from "@/types/commerce";
import type { MediaAsset } from "@/types/media";

export function Philosophy({ image }: { image: MediaAsset }) {
  return (
    <section className="section-y bg-[var(--sand)]/60" aria-labelledby="philosophy-title">
      <div className="shell grid gap-14 lg:grid-cols-12 lg:items-center">
        <ParallaxFrame className="aspect-[4/5] lg:col-span-5" speed={7}>
          <Photo image={image} sizes="(min-width: 1024px) 40vw, 100vw" layout="fill" />
        </ParallaxFrame>
        <div className="lg:col-span-6 lg:col-start-7">
          <h2 id="philosophy-title" className="font-display text-display-md italic font-light">
            What we believe
          </h2>
          <blockquote className="mt-10 border-l border-[var(--champagne-deep)] pl-6">
            <p className="font-display text-display-sm italic">
              &ldquo;We would rather miss a posed group than the look on your father&rsquo;s face.&rdquo;
            </p>
          </blockquote>
          <div className="mt-10 space-y-5 text-lg leading-relaxed text-muted-foreground">
            <p>
              We work quietly, mostly from the edges of the room, and we don&rsquo;t direct your day. When we do ask for your time
              it&rsquo;s twenty minutes at golden hour, somewhere beautiful, just the two of you.
            </p>
            <p>
              Every gallery is edited and graded by hand. You&rsquo;ll receive a story, not a hard drive: told in order, from the first
              button to the last song.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Collections side by side, separated by hairlines rather than boxed into cards. */
export function PackageColumns({ packages, detailed = false }: { packages: WeddingPackage[]; detailed?: boolean }) {
  return (
    <Stagger stagger={0.12} y={40}>
      <ul className="grid divide-y divide-line border-y border-line md:grid-cols-3 md:divide-x md:divide-y-0">
        {packages.map((pkg) => (
          <li
            key={pkg.id}
            data-reveal=""
            className={cn("relative flex flex-col px-2 py-10 md:px-8 lg:px-12", pkg.highlighted && "bg-[var(--sand)]/45")}
          >
            {pkg.highlighted ? (
              <p className="mb-4 font-sans text-xs text-[var(--umber)]">Most booked</p>
            ) : (
              <p className="mb-4 font-sans text-xs text-transparent select-none md:block" aria-hidden="true">
                &nbsp;
              </p>
            )}
            <h3 className="font-display text-4xl italic">{pkg.name}</h3>
            <p className="mt-3 min-h-12 text-muted-foreground">{pkg.tagline}</p>
            <p className="mt-8 font-sans text-sm text-muted-foreground">
              From <span className="font-display text-4xl text-foreground tabular-nums">{formatPrice(pkg.price)}</span>
            </p>
            <p className="mt-2 font-sans text-sm text-muted-foreground">
              {pkg.coverage}, {pkg.photographers} {pkg.photographers === 1 ? "photographer" : "photographers"}
            </p>
            <ul className={cn("mt-8 space-y-3 font-sans text-sm", !detailed && "md:min-h-44")}>
              {pkg.includes.map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 h-px w-3 shrink-0 bg-[var(--champagne-deep)]" />
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href="/weddings/enquire"
              className={cn(
                "mt-10 inline-flex min-h-12 items-center justify-center border px-6 font-sans text-sm transition-colors duration-300",
                pkg.highlighted
                  ? "border-foreground bg-foreground text-background hover:bg-[var(--umber)] hover:border-[var(--umber)]"
                  : "border-foreground/50 hover:border-foreground hover:bg-foreground hover:text-background",
              )}
            >
              Enquire about {pkg.name}
            </Link>
          </li>
        ))}
      </ul>
    </Stagger>
  );
}
