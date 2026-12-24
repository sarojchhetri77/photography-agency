import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ParallaxFrame } from "@/components/animations/parallax";
import { RevealImage } from "@/components/animations/reveal-image";
import { SplitReveal } from "@/components/animations/split-reveal";
import { FilmDialog } from "@/components/shared/film-dialog";
import { LightboxGroup, LightboxTrigger } from "@/components/shared/lightbox";
import { Photo, StockMark } from "@/components/shared/photo";
import { Part, content, grid, margin, type } from "@/components/wedding-site/page-parts";
import { weddingService } from "@/features/weddings/wedding.service";
import { coupleNames, formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export async function generateStaticParams() {
  const weddings = await weddingService.getAll();
  return weddings.map((wedding) => ({ slug: wedding.slug }));
}

export async function generateMetadata({ params }: PageProps<"/weddings/stories/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const wedding = await weddingService.getBySlug(slug);
  if (!wedding) return {};
  return pageMetadata({
    title: `${coupleNames(wedding)}, ${wedding.location}`,
    description: wedding.summary,
    path: `/weddings/stories/${wedding.slug}`,
    site: "wedding",
  });
}

/**
 * Every story page shares one prefetched shell: the cover-shaped placeholder
 * below. The story itself depends on the URL, so it reads `params` inside the
 * Suspense boundary and streams in, which keeps clicks from the stories list
 * instant (reading `params` up here would tie the shell to a single story).
 */
export default function WeddingStoryPage({ params }: PageProps<"/weddings/stories/[slug]">) {
  return (
    <Suspense fallback={<StoryPlaceholder />}>
      <Story params={params} />
    </Suspense>
  );
}

/** The shape of a story while it arrives: the dark cover with the names low on the left, then the facts beside the summary. */
function StoryPlaceholder() {
  return (
    <article aria-busy="true" aria-label="Loading the story">
      <div className="relative h-[100svh] min-h-[620px] bg-[#221d1a] text-[#f4f1ea]">
        <div className={cn(grid, "h-full content-end gap-y-4 pb-14 sm:pb-20")}>
          <div className={margin}>
            <div className="h-3.5 w-20 bg-current opacity-15 lg:mb-4" />
          </div>
          <div className={content}>
            <div className="h-[clamp(3rem,9vw,8.5rem)] w-[min(36rem,80%)] bg-current opacity-10" />
            <div className="mt-6 h-4 w-64 max-w-full bg-current opacity-15" />
          </div>
        </div>
      </div>
      <div className={cn(grid, "gap-y-10 py-[clamp(4rem,8vw,7rem)]")}>
        <div className={cn(margin, "space-y-5")}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-3 w-14 bg-line" />
              <div className="h-3.5 w-24 bg-line" />
            </div>
          ))}
        </div>
        <div className={cn(content, "space-y-4")}>
          <div className="h-8 w-[min(34rem,90%)] bg-line" />
          <div className="h-8 w-[min(26rem,70%)] bg-line" />
        </div>
      </div>
    </article>
  );
}

async function Story({ params }: { params: PageProps<"/weddings/stories/[slug]">["params"] }) {
  const { slug } = await params;
  const wedding = await weddingService.getBySlug(slug);
  if (!wedding) notFound();

  const all = await weddingService.getAll();
  const next = all[(all.findIndex((w) => w.id === wedding.id) + 1) % all.length]!;
  const indexById = new Map(wedding.gallery.map((image, index) => [image.id, index]));
  const names = coupleNames(wedding);

  const facts = [
    { term: "Date", detail: <time dateTime={wedding.date}>{formatDate(wedding.date)}</time> },
    { term: "Venue", detail: wedding.venue },
    { term: "Place", detail: wedding.location },
    { term: "Photographs", detail: `${wedding.gallery.length}, in order` },
    ...(wedding.film ? [{ term: "Film", detail: wedding.film.duration }] : []),
  ];

  return (
    <article>
      {/* The cover, full bleed: the names sit low on the left, on the site grid. */}
      <header className="relative h-[100svh] min-h-[620px] overflow-hidden bg-[#221d1a] text-[#f4f1ea]">
        <ParallaxFrame className="absolute inset-0" speed={8}>
          <Photo
            image={wedding.coverImage}
            sizes="100vw"
            preload
            layout="fill"
            label="minimal"
            labelPosition="top-right"
            stockMark={false}
          />
        </ParallaxFrame>
        {wedding.coverImage.stock ? <StockMark belowHeader /> : null}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#221d1a]/85 via-[#221d1a]/15 to-[#221d1a]/30" />
        <div className={cn(grid, "relative h-full content-end gap-y-4 pb-14 sm:pb-20")}>
          <p className={cn(margin, "font-sans text-sm tabular-nums opacity-85 lg:pb-4")}>
            <time dateTime={wedding.date}>{formatDate(wedding.date, "month")}</time>
          </p>
          <div className={content}>
            <SplitReveal>
              <h1 className={cn(type.title, "max-w-[14ch] text-[clamp(3rem,9vw,8.5rem)] leading-[0.95]")}>{names}</h1>
            </SplitReveal>
            <p className="mt-5 font-serif text-lg opacity-85">
              {wedding.venue}, {wedding.location}
            </p>
          </div>
        </div>
      </header>

      {/* The facts of the day in the margin, their story beside them. */}
      <section aria-label="About this wedding" className={cn(grid, "gap-y-10 py-[clamp(4rem,8vw,7rem)]")}>
        <dl className={cn(margin, "grid grid-cols-2 gap-x-6 gap-y-5 font-sans text-sm sm:grid-cols-3 lg:block lg:space-y-5")}>
          {facts.map((fact) => (
            <div key={fact.term}>
              <dt className="text-muted-foreground">{fact.term}</dt>
              <dd className="mt-1">{fact.detail}</dd>
            </div>
          ))}
        </dl>
        <div className={content}>
          <p className="max-w-[34ch] font-serif text-[clamp(1.5rem,2.4vw,2.125rem)] leading-[1.4] text-balance">{wedding.summary}</p>
          <div className={cn(type.body, "mt-10 max-w-[60ch] space-y-5")}>
            {wedding.description.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <LightboxGroup images={wedding.gallery} label={`${names} gallery`}>
        {/* The chapters of the day, numbered in the margin the way the home page keeps the time. */}
        <div className="space-y-24 sm:space-y-32">
          {wedding.chapters.map((chapter, chapterIndex) => {
            const images = chapter.imageIds.map((id) => wedding.gallery[indexById.get(id) ?? -1]).filter((image) => image !== undefined);
            const [lead, ...others] = images;
            return (
              <section key={chapter.title} aria-labelledby={`chapter-${chapterIndex}`} className={cn(grid, "gap-y-8")}>
                <div className={margin}>
                  <p
                    aria-hidden="true"
                    className="font-sans text-[clamp(2rem,4vw,3.75rem)] leading-none font-light tracking-[-0.04em] tabular-nums lg:sticky lg:top-28"
                  >
                    {chapterIndex + 1}
                  </p>
                </div>
                <div className={cn(content, "grid gap-10 lg:grid-cols-10")}>
                  <div className="lg:col-span-3">
                    <div className="lg:sticky lg:top-28">
                      <h2 id={`chapter-${chapterIndex}`} className={cn(type.title, "text-[clamp(1.75rem,2.6vw,2.5rem)] leading-[1.05]")}>
                        <span className="sr-only">Chapter {chapterIndex + 1}: </span>
                        {chapter.title}
                      </h2>
                      <p className={cn(type.body, "mt-5 max-w-[34ch]")}>{chapter.text}</p>
                    </div>
                  </div>
                  <div className="space-y-5 sm:space-y-8 lg:col-span-7">
                    {lead ? (
                      <RevealImage>
                        <LightboxTrigger index={indexById.get(lead.id) ?? 0}>
                          <Photo image={lead} sizes="(min-width: 1024px) 50vw, 100vw" />
                        </LightboxTrigger>
                      </RevealImage>
                    ) : null}
                    {others.length > 0 ? (
                      <div className="grid grid-cols-2 items-start gap-4 sm:gap-8">
                        {others.map((image, i) => (
                          <RevealImage
                            key={image.id}
                            delay={i * 0.1}
                            className={cn(
                              i % 2 === 1 && "mt-12 sm:mt-24",
                              others.length % 2 === 1 && i === others.length - 1 && "col-span-2 w-3/4",
                            )}
                          >
                            <LightboxTrigger index={indexById.get(image.id) ?? 0}>
                              <Photo image={image} sizes="(min-width: 1024px) 25vw, 50vw" />
                            </LightboxTrigger>
                          </RevealImage>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        {wedding.quote ? (
          <section aria-label={`In ${names}'s words`} className={cn(grid, "py-[clamp(5rem,10vw,9rem)]")}>
            <figure className={cn(content, "lg:col-start-3")}>
              <blockquote>
                <p className="max-w-[30ch] font-serif text-[clamp(1.75rem,3.2vw,2.875rem)] leading-[1.3] text-balance">
                  &ldquo;{wedding.quote}&rdquo;
                </p>
              </blockquote>
              <figcaption className="mt-6 font-sans text-sm text-muted-foreground">{names}</figcaption>
            </figure>
          </section>
        ) : null}

        {wedding.film ? (
          <Part id="film-title" title="Their film" aside={wedding.film.duration} className="pt-0">
            <FilmDialog film={wedding.film} sizes="(min-width: 1024px) 80vw, 100vw" />
          </Part>
        ) : null}

        <Part id="full-gallery-title" title="The full gallery" aside={`${wedding.gallery.length} photographs, in order`}>
          <ol className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
            {wedding.gallery.map((image, index) => (
              <li key={image.id}>
                <LightboxTrigger index={index} className="overflow-hidden">
                  <div className="relative aspect-square">
                    <Photo
                      image={image}
                      sizes="(min-width: 1024px) 14vw, 33vw"
                      layout="fill"
                      label="none"
                      className="transition-transform duration-700 ease-cinema group-hover/lb:scale-105"
                    />
                  </div>
                </LightboxTrigger>
              </li>
            ))}
          </ol>
        </Part>
      </LightboxGroup>

      <nav aria-label="Next story" className="border-t border-line">
        <Link href={`/weddings/stories/${next.slug}`} className={cn(grid, "group/next items-center gap-y-8 py-16 sm:py-24")}>
          <p className={cn(margin, "font-sans text-sm text-muted-foreground")}>Next story</p>
          <div className="lg:col-span-5">
            <p className={cn(type.title, "text-[clamp(2.25rem,4.6vw,4.25rem)] leading-[1] transition-opacity group-hover/next:opacity-70")}>
              {coupleNames(next)}
            </p>
            <p className="mt-3 font-serif text-base text-muted-foreground">
              {next.venue}, {next.location}
            </p>
          </div>
          <div className="overflow-hidden lg:col-span-5">
            <Photo
              image={next.coverImage}
              sizes="(min-width: 1024px) 38vw, 100vw"
              label="minimal"
              className="transition-transform duration-[1.4s] ease-cinema group-hover/next:scale-[1.04]"
            />
          </div>
        </Link>
      </nav>
    </article>
  );
}
