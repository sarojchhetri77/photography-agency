import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ParallaxFrame } from "@/components/animations/parallax";
import { RevealImage } from "@/components/animations/reveal-image";
import { SplitReveal } from "@/components/animations/split-reveal";
import { FilmDialog } from "@/components/shared/film-dialog";
import { LightboxGroup, LightboxTrigger } from "@/components/shared/lightbox";
import { Photo, StockMark } from "@/components/shared/photo";
import { WeddingCta } from "@/components/wedding-site/home/wedding-sections";
import { settingsService } from "@/features/settings/settings.service";
import { weddingService } from "@/features/weddings/wedding.service";
import { coupleNames, formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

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

export default async function WeddingStoryPage({ params }: PageProps<"/weddings/stories/[slug]">) {
  const { slug } = await params;
  const wedding = await weddingService.getBySlug(slug);
  if (!wedding) notFound();

  const [all, settings] = await Promise.all([weddingService.getAll(), settingsService.get()]);
  const next = all[(all.findIndex((w) => w.id === wedding.id) + 1) % all.length]!;
  const indexById = new Map(wedding.gallery.map((image, index) => [image.id, index]));
  const names = coupleNames(wedding);

  return (
    <article>
      <header className="relative h-[100svh] min-h-[620px] overflow-hidden bg-[#2a211b] text-[#fbf7f0]">
        <ParallaxFrame className="absolute inset-0" speed={8}>
          <Photo image={wedding.coverImage} sizes="100vw" preload layout="fill" label="minimal" labelPosition="top-right" stockMark={false} />
        </ParallaxFrame>
        {wedding.coverImage.stock ? <StockMark belowHeader /> : null}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#2a211b]/85 via-[#2a211b]/20 to-[#2a211b]/30" />
        <div className="shell relative flex h-full flex-col items-center justify-end pb-16 text-center sm:pb-24">
          <p className="font-sans text-sm text-[#fbf7f0]/80">
            {wedding.venue}, {wedding.location}
          </p>
          <SplitReveal>
            <h1 className="mt-4 font-display text-display-xl italic font-light">{names}</h1>
          </SplitReveal>
          <p className="mt-6 font-sans text-sm text-[#fbf7f0]/80">
            <time dateTime={wedding.date}>{formatDate(wedding.date)}</time>
          </p>
        </div>
      </header>

      <section className="shell section-y-sm text-center" aria-label="About this wedding">
        <p className="mx-auto max-w-3xl font-display text-display-sm italic text-balance">{wedding.summary}</p>
        <div className="mx-auto mt-10 max-w-2xl space-y-5 text-lg leading-relaxed text-muted-foreground">
          {wedding.description.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
        </div>
      </section>

      <LightboxGroup images={wedding.gallery} label={`${names} gallery`}>
        <div className="space-y-28 sm:space-y-40">
          {wedding.chapters.map((chapter, chapterIndex) => {
            const images = chapter.imageIds
              .map((id) => wedding.gallery[indexById.get(id) ?? -1])
              .filter((image) => image !== undefined);
            const [lead, ...others] = images;
            return (
              <section key={chapter.title} aria-labelledby={`chapter-${chapterIndex}`} className="shell">
                <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
                  <div className={cn("lg:col-span-4 lg:pt-10", chapterIndex % 2 === 1 && "lg:order-2 lg:col-start-9")}>
                    <div className="lg:sticky lg:top-32">
                      <p className="font-display text-3xl italic text-[var(--champagne-deep)]" aria-hidden="true">
                        {ROMAN[chapterIndex] ?? chapterIndex + 1}
                      </p>
                      <h2 id={`chapter-${chapterIndex}`} className="mt-3 font-display text-display-md italic font-light">
                        <span className="sr-only">Chapter {chapterIndex + 1}: </span>
                        {chapter.title}
                      </h2>
                      <p className="mt-5 max-w-sm text-lg leading-relaxed text-muted-foreground">{chapter.text}</p>
                    </div>
                  </div>
                  <div className={cn("space-y-6 sm:space-y-10 lg:col-span-8", chapterIndex % 2 === 1 && "lg:order-1 lg:col-start-1")}>
                    {lead ? (
                      <RevealImage>
                        <LightboxTrigger index={indexById.get(lead.id) ?? 0}>
                          <Photo image={lead} sizes="(min-width: 1024px) 60vw, 100vw" />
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
                              others.length % 2 === 1 && i === others.length - 1 && "col-span-2 mx-auto w-3/4",
                            )}
                          >
                            <LightboxTrigger index={indexById.get(image.id) ?? 0}>
                              <Photo image={image} sizes="(min-width: 1024px) 30vw, 50vw" />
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
          <section className="shell section-y text-center" aria-label={`In ${names}'s words`}>
            <blockquote>
              <p className="mx-auto max-w-4xl font-display text-display-md italic font-light">&ldquo;{wedding.quote}&rdquo;</p>
              <footer className="mt-6 font-sans text-sm text-muted-foreground">{names}</footer>
            </blockquote>
          </section>
        ) : null}

        {wedding.film ? (
          <section className="shell pb-28" aria-labelledby="film-title">
            <h2 id="film-title" className="mb-8 text-center font-display text-display-sm italic">
              Their film
            </h2>
            <div className="mx-auto max-w-5xl">
              <FilmDialog film={wedding.film} sizes="(min-width: 1024px) 64rem, 100vw" />
            </div>
          </section>
        ) : null}

        <section className="shell pb-28" aria-labelledby="full-gallery-title">
          <div className="mb-10 flex items-end justify-between gap-6 border-t border-line pt-10">
            <h2 id="full-gallery-title" className="font-display text-display-sm italic">
              The full gallery
            </h2>
            <p className="font-sans text-sm text-muted-foreground">{wedding.gallery.length} photographs, in order</p>
          </div>
          <ol className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
            {wedding.gallery.map((image, index) => (
              <li key={image.id}>
                <LightboxTrigger index={index} className="overflow-hidden">
                  <div className="relative aspect-square">
                    <Photo
                      image={image}
                      sizes="(min-width: 1024px) 16vw, 33vw"
                      layout="fill"
                      label="none"
                      className="transition-transform duration-700 ease-cinema group-hover/lb:scale-105"
                    />
                  </div>
                </LightboxTrigger>
              </li>
            ))}
          </ol>
        </section>
      </LightboxGroup>

      <nav aria-label="Next story" className="border-t border-line">
        <Link href={`/weddings/stories/${next.slug}`} className="group/next shell grid items-center gap-8 py-20 sm:grid-cols-2 sm:py-28">
          <div>
            <p className="font-sans text-sm text-muted-foreground">Next story</p>
            <p className="mt-3 font-display text-display-lg italic font-light transition-colors group-hover/next:text-[var(--umber)]">
              {coupleNames(next)}
            </p>
            <p className="mt-2 font-sans text-sm text-muted-foreground">{next.location}</p>
          </div>
          <div className="overflow-hidden">
            <Photo
              image={next.coverImage}
              sizes="(min-width: 640px) 45vw, 100vw"
              label="minimal"
              className="transition-transform duration-[1.4s] ease-cinema group-hover/next:scale-[1.04]"
            />
          </div>
        </Link>
      </nav>

      <WeddingCta year={settings.bookingYear} accepting={settings.acceptingBookings} />
    </article>
  );
}
