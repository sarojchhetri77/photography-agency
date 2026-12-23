import Link from "next/link";
import { ParallaxFrame } from "@/components/animations/parallax";
import { RevealImage } from "@/components/animations/reveal-image";
import { SplitReveal } from "@/components/animations/split-reveal";
import { Stagger } from "@/components/animations/stagger";
import { FilmDialog } from "@/components/shared/film-dialog";
import { Photo } from "@/components/shared/photo";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { WeddingPackage } from "@/types/commerce";
import type { FilmAsset, MediaAsset } from "@/types/media";

export function WeddingIntro({ left, right }: { left: MediaAsset; right: MediaAsset }) {
  return (
    <section className="section-y" aria-labelledby="wedding-intro-title">
      <div className="shell grid items-center gap-12 lg:grid-cols-12">
        <RevealImage className="hidden lg:col-span-3 lg:block">
          <Photo image={left} sizes="22vw" label="none" />
        </RevealImage>
        <div className="text-center lg:col-span-6">
          <h2 id="wedding-intro-title" className="sr-only">
            Our approach
          </h2>
          <SplitReveal>
            <p className="font-display text-display-sm text-balance">
              A wedding passes in a blink. We photograph it so that, years from now, you can stand inside it again: the
              nerves, the light, the people you love, all of it exactly as it felt.
            </p>
          </SplitReveal>
          <Link href="/weddings/about" className="link-underline mt-10 inline-block font-sans text-sm text-[var(--umber)]">
            About us
          </Link>
        </div>
        <RevealImage className="mx-auto w-2/3 lg:col-span-3 lg:mt-40 lg:w-full" delay={0.15}>
          <Photo image={right} sizes="(min-width: 1024px) 22vw, 66vw" label="none" />
        </RevealImage>
      </div>
    </section>
  );
}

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
              We work quietly, mostly from the edges of the room, and we don&rsquo;t direct your day. When we do ask for
              your time it&rsquo;s twenty minutes at golden hour, somewhere beautiful, just the two of you.
            </p>
            <p>
              Every gallery is edited and graded by hand. You&rsquo;ll receive a story, not a hard drive: told in order,
              from the first button to the last song.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PreWedding({ images }: { images: MediaAsset[] }) {
  return (
    <section className="section-y-sm overflow-x-clip" aria-labelledby="prewedding-title">
      <div className="shell grid gap-8 lg:grid-cols-12 lg:items-end">
        <h2 id="prewedding-title" className="font-display text-display-lg italic font-light lg:col-span-6">
          Before the day
        </h2>
        <div className="lg:col-span-5 lg:col-start-8">
          <p className="text-lg leading-relaxed text-muted-foreground">
            A pre-wedding session is two unhurried hours somewhere you love: your neighbourhood, a coastline, the café
            where it started. It&rsquo;s also the best way to get used to us before the big day.
          </p>
          <Link href="/weddings/packages" className="link-underline mt-6 inline-block font-sans text-sm text-[var(--umber)]">
            Included in Classic and Heirloom
          </Link>
        </div>
      </div>
      <ul
        className="no-scrollbar mt-14 flex snap-x snap-mandatory items-end gap-4 overflow-x-auto px-[clamp(1.25rem,4vw,4rem)] pb-2 sm:gap-8"
        tabIndex={0}
        aria-label="Pre-wedding sessions, scrollable"
      >
        {images.map((image, index) => (
          <li
            key={image.id}
            className={cn(
              "shrink-0 snap-start",
              image.width / image.height > 2 ? "w-[86vw] sm:w-[60vw] lg:w-[44vw]" : image.width > image.height ? "w-[78vw] sm:w-[48vw] lg:w-[34vw]" : "w-[62vw] sm:w-[34vw] lg:w-[22vw]",
              index % 2 === 1 && "sm:mb-16",
            )}
          >
            <RevealImage delay={index * 0.06}>
              <Photo image={image} sizes="(min-width: 1024px) 34vw, 80vw" />
            </RevealImage>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Films({ films }: { films: FilmAsset[] }) {
  const [feature, ...rest] = films;
  if (!feature) return null;
  return (
    <section className="section-y bg-[#2a211b] text-[#f5efe4] [--muted-foreground:#cbbba6]" aria-labelledby="films-title">
      <div className="shell">
        <div className="mb-14 grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="films-title" className="font-display text-display-lg italic font-light lg:col-span-6">
            Wedding films
          </h2>
          <p className="text-lg leading-relaxed text-muted-foreground lg:col-span-5 lg:col-start-8">
            Short documentary films, cut to licensed music, with the vows and speeches in your own voices.
          </p>
        </div>
        <FilmDialog film={feature} sizes="(min-width: 1024px) 90vw, 100vw" />
        <p className="mt-4 font-display text-2xl italic">{feature.title}</p>
        {rest.length > 0 ? (
          <div className="mt-14 grid gap-10 sm:grid-cols-2">
            {rest.slice(0, 2).map((film) => (
              <div key={film.id}>
                <FilmDialog film={film} sizes="(min-width: 640px) 45vw, 100vw" size="sm" />
                <p className="mt-4 font-display text-xl italic">{film.title}</p>
                <p className="mt-1 font-sans text-sm text-muted-foreground">{film.description}</p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function PackagesPreview({ packages }: { packages: WeddingPackage[] }) {
  return (
    <section className="section-y-sm" aria-labelledby="collections-title">
      <div className="shell">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 id="collections-title" className="font-display text-display-lg italic font-light">
            Collections
          </h2>
          <p className="mt-6 font-sans text-muted-foreground">
            Three starting points. Every wedding is different, so every quote is tailored after we talk.
          </p>
        </div>
        <PackageColumns packages={packages} />
        <div className="mt-14 text-center">
          <Link href="/weddings/packages" className="link-underline font-sans text-sm text-[var(--umber)]">
            Compare collections and add-ons
          </Link>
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
        <li key={pkg.id} data-reveal="" className={cn("relative flex flex-col px-2 py-10 md:px-8 lg:px-12", pkg.highlighted && "bg-[var(--sand)]/45")}>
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

export function WeddingCta({ year, accepting }: { year: number; accepting: boolean }) {
  return (
    <section className="section-y border-t border-line text-center" aria-labelledby="wedding-cta-title">
      <div className="shell">
        <SplitReveal>
          <h2 id="wedding-cta-title" className="mx-auto max-w-[14ch] font-display text-display-xl italic font-light">
            Tell us about your day
          </h2>
        </SplitReveal>
        <p className="mx-auto mt-8 max-w-md font-sans text-muted-foreground">
          {accepting
            ? `We're now booking weddings for ${year}. Dates go quickly in May to September.`
            : "We're fully booked for now, but tell us your date: we keep a short waiting list."}
        </p>
        <Link
          href="/weddings/enquire"
          className="mt-10 inline-flex min-h-14 items-center bg-foreground px-10 font-sans text-sm text-background transition-colors duration-300 hover:bg-[var(--umber)]"
        >
          Begin your enquiry
        </Link>
      </div>
    </section>
  );
}
