import type { Metadata } from "next";
import Link from "next/link";
import { ScrollFocus } from "@/components/animations/scroll-focus";
import { FilmDialog } from "@/components/shared/film-dialog";
import { Photo } from "@/components/shared/photo";
import { StoryOrder, type StoryRow } from "@/components/wedding-site/home/story-order";
import { Hour, TheDay } from "@/components/wedding-site/home/the-day";
import { siteConfig } from "@/config/site";
import { packageService } from "@/features/packages/package.service";
import { testimonialService } from "@/features/testimonials/testimonial.service";
import { weddingService } from "@/features/weddings/wedding.service";
import { coupleNames, formatDate, formatPrice } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import type { Wedding } from "@/types/wedding";
import type { FilmAsset, MediaAsset } from "@/types/media";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Wedding photography & films",
    description: siteConfig.wedding.description,
    path: "/weddings",
    site: "wedding",
  }),
  title: { absolute: `${siteConfig.wedding.name}, wedding photography & films` },
};

const headline = "font-sans font-light tracking-[-0.035em] text-balance";
const body = "font-serif text-[1.1875rem] leading-[1.65] text-muted-foreground";
const textLink = "link-underline font-sans text-sm";

/** A gallery photograph by position; galleries run in the order of the day (0–2 morning, 3–6 ceremony, 7–8 golden hour, 9–11 night). */
function shot(wedding: Wedding | undefined, index: number): MediaAsset | undefined {
  return wedding?.gallery[index] ?? wedding?.coverImage;
}

export default async function WeddingHomePage() {
  const [all, featured, testimonials, packages] = await Promise.all([
    weddingService.getAll(),
    weddingService.getFeatured(),
    testimonialService.getAll({ scope: "wedding" }),
    packageService.getAll(),
  ]);

  const bySlug = (slug: string) => all.find((w) => w.slug === slug);
  const amara = bySlug("amara-and-teo") ?? all[0];
  const leila = bySlug("leila-and-jonah") ?? all[1];
  const claire = bySlug("claire-and-mateo") ?? all[3];
  const hannah = bySlug("hannah-and-kofi") ?? all[5];

  const rows: StoryRow[] = featured.map((w) => ({
    id: w.id,
    names: coupleNames(w),
    place: `${w.venue}, ${w.location}`,
    when: formatDate(w.date, "month"),
    href: `/weddings/stories/${w.slug}`,
    image: w.coverImage,
  }));

  const candid = [shot(leila, 9), shot(claire, 7), shot(amara, 10), shot(hannah, 7)].filter((m): m is MediaAsset => Boolean(m));
  const films = all.map((w) => w.film).filter((f): f is FilmAsset => Boolean(f));
  const [feature, ...moreFilms] = films;
  const words = testimonials.slice(0, 2);

  const hero = shot(amara, 1);
  const heroSmall = shot(amara, 0);
  const edges = [shot(leila, 1), shot(claire, 2)];
  const golden = [shot(amara, 8), shot(leila, 7)];

  return (
    <TheDay>
      <ScrollFocus>
        {/* 08:30. The opening: what we do, said once, beside the first photograph of the morning. */}
        <Hour id="getting-ready" time="08:30" moment="Getting ready" light="morning" className="pt-32 sm:pt-40 lg:pt-44">
          <div className="grid gap-12 lg:grid-cols-10 lg:gap-10">
            <div className="lg:col-span-5 lg:pt-6">
              <h1 id="getting-ready-title" data-day-title="" className={`${headline} text-[clamp(2.75rem,6.4vw,6rem)] leading-[0.98]`}>
                From the first button to the last song.
              </h1>
              <p data-day-intro="" className={`${body} mt-10 max-w-[34ch]`}>
                We photograph and film weddings across Europe and further afield. The whole day, in the order it happens, delivered as a
                story you can step back into.
              </p>
              <div data-day-intro="" className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link
                  href="/weddings/enquire"
                  className="inline-flex min-h-12 items-center bg-foreground px-7 font-sans text-sm text-background transition-colors duration-300 hover:bg-[var(--umber)]"
                >
                  Check your date
                </Link>
                {amara ? (
                  <Link href={`/weddings/stories/${amara.slug}`} className={textLink}>
                    See {coupleNames(amara)}&rsquo;s day
                  </Link>
                ) : null}
              </div>
            </div>

            <div className="relative grid grid-cols-5 items-end gap-4 lg:col-span-5">
              {heroSmall ? (
                <div data-day-intro="" className="col-span-2 self-start lg:mt-[45%]">
                  <Photo image={heroSmall} sizes="(min-width: 1024px) 14vw, 38vw" label="none" />
                </div>
              ) : null}
              {hero ? (
                <div data-day-photo="" className="col-span-3 overflow-hidden">
                  <Photo image={hero} sizes="(min-width: 1024px) 24vw, 58vw" preload label="minimal" />
                </div>
              ) : null}
            </div>
          </div>
        </Hour>

        {/* 11:40. How we work, in two sentences and two photographs taken from the edge of the room. */}
        <Hour id="before" time="11:40" moment="Before the ceremony" light="late">
          <div className="grid gap-12 lg:grid-cols-10 lg:gap-10">
            <div className="lg:col-span-4">
              <h2 id="before-title" data-sf-lines="" className={`${headline} text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02]`}>
                We stay at the edges of the room.
              </h2>
              <div className={`${body} mt-8 max-w-[38ch] space-y-5`}>
                <p>
                  We don&rsquo;t direct your day or line people up for the camera. Most of what we take, nobody notices us taking: your
                  mother fixing a strap, the best man reading his notes for the ninth time.
                </p>
                <p>When we ask for your time, it&rsquo;s twenty minutes at golden hour. The rest of the day is yours.</p>
              </div>
              <Link href="/weddings/about" className={`${textLink} mt-8 inline-block`}>
                How we work
              </Link>
            </div>
            <div className="grid grid-cols-6 items-start gap-4 lg:col-span-6">
              {edges[0] ? (
                <div className="col-span-4" data-sf-frame="">
                  <Photo image={edges[0]} sizes="(min-width: 1024px) 30vw, 62vw" label="none" />
                </div>
              ) : null}
              {edges[1] ? (
                <div className="col-span-2 mt-[60%]" data-sf-drift="">
                  <Photo image={edges[1]} sizes="(min-width: 1024px) 15vw, 32vw" label="none" />
                </div>
              ) : null}
            </div>
          </div>
        </Hour>

        {/* 14:00. Recent weddings, set like an order of service. */}
        <Hour id="ceremony" time="14:00" moment="The ceremony" light="afternoon">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6 lg:mb-16">
            <h2 id="ceremony-title" data-sf-lines="" className={`${headline} text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02]`}>
              Recent weddings
            </h2>
            <Link href="/weddings/portfolio" className={textLink}>
              All stories
            </Link>
          </div>
          <StoryOrder rows={rows} />
        </Hour>

        {/* 18:20. The portrait session, the one time we ask for anything. */}
        <Hour id="golden" time="18:20" moment="Golden hour" light="golden">
          <h2 id="golden-title" data-sf-lines="" className={`${headline} max-w-[16ch] text-[clamp(2.5rem,5.6vw,5.25rem)] leading-[1]`}>
            Twenty minutes, just the two of you.
          </h2>
          <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-10 lg:items-end">
            {golden[0] ? (
              <div className="lg:col-span-7" data-sf-frame="">
                <Photo image={golden[0]} sizes="(min-width: 1024px) 58vw, 100vw" label="minimal" />
              </div>
            ) : null}
            <div className="lg:col-span-3">
              {golden[1] ? (
                <div className="mb-8 hidden w-3/4 lg:block" data-sf-drift="">
                  <Photo image={golden[1]} sizes="18vw" label="none" />
                </div>
              ) : null}
              <p className={`${body} max-w-[34ch]`}>
                Before dinner we take you somewhere close and beautiful while the light is low and warm. No props, no poses held for a count
                of three. You walk, you talk, we keep up.
              </p>
            </div>
          </div>
        </Hour>

        {/* 20:15. The candid hour: the photographs nobody posed for, and what couples said afterwards. */}
        <Hour id="dinner" time="20:15" moment="Dinner and speeches" light="dusk">
          <h2 id="dinner-title" data-sf-lines="" className={`${headline} text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02]`}>
            The parts nobody planned.
          </h2>
          <ul className="mt-12 grid grid-cols-2 items-start gap-4 lg:mt-16 lg:grid-cols-4 lg:gap-6">
            {candid.map((image, index) => (
              <li key={image.id} className={index % 2 === 1 ? "mt-[30%]" : undefined} data-sf-drift="">
                <Photo image={image} sizes="(min-width: 1024px) 20vw, 46vw" label="none" />
              </li>
            ))}
          </ul>
          {words.length ? (
            <div className="mt-20 grid gap-14 lg:mt-28 lg:grid-cols-2 lg:gap-10">
              {words.map((word) => (
                <figure key={word.id} className="max-w-[40ch]">
                  <blockquote>
                    <p className="font-serif text-[clamp(1.375rem,2vw,1.75rem)] leading-[1.45]">&ldquo;{word.quote}&rdquo;</p>
                  </blockquote>
                  <figcaption className="mt-5 font-sans text-sm text-muted-foreground">{word.context}</figcaption>
                </figure>
              ))}
            </div>
          ) : null}
        </Hour>

        {/* 22:40. Films, for the voices and the music. */}
        {feature ? (
          <Hour id="dancing" time="22:40" moment="The dancing" light="night" until="00:30">
            <div className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-10 lg:items-end lg:gap-10">
              <h2
                id="dancing-title"
                data-sf-lines=""
                className={`${headline} text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02] lg:col-span-5`}
              >
                Your day as a film.
              </h2>
              <p className={`${body} max-w-[40ch] lg:col-span-5`}>
                Short documentary films cut to licensed music, with the vows and the speeches in your own voices.
              </p>
            </div>
            <FilmDialog film={feature} sizes="(min-width: 1024px) 80vw, 100vw" />
            <p className="mt-4 font-sans text-base">{feature.title}</p>
            {moreFilms.length ? (
              <ul className="mt-14 grid gap-10 sm:grid-cols-2">
                {moreFilms.slice(0, 2).map((film) => (
                  <li key={film.id}>
                    <FilmDialog film={film} sizes="(min-width: 640px) 40vw, 100vw" size="sm" />
                    <p className="mt-4 font-sans text-base">{film.title}</p>
                    {film.description ? <p className="mt-1 font-serif text-base text-muted-foreground">{film.description}</p> : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </Hour>
        ) : null}

        {/* Six weeks later. The clock stops: the gallery, the collections, and the one thing to do next. */}
        <Hour id="after" time="09:00" moment="Six weeks later" light="after" still>
          <div className="grid gap-12 lg:grid-cols-10 lg:gap-10">
            <div className="lg:col-span-4">
              <h2 id="after-title" data-sf-lines="" className={`${headline} text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02]`}>
                Your gallery arrives, told in order.
              </h2>
              <p className={`${body} mt-8 max-w-[36ch]`}>
                Every photograph is chosen, edited and graded by hand, then sequenced from the first button to the last song. You get a
                story, not a hard drive.
              </p>
              <p className={`${body} mt-5 max-w-[36ch]`}>
                Classic and Heirloom include a pre-wedding session: two unhurried hours somewhere you love.
              </p>
            </div>

            <div className="lg:col-span-6">
              <ul className="border-t border-line">
                {packages.map((pkg) => (
                  <li key={pkg.id} className="grid gap-x-8 gap-y-2 border-b border-line py-7 sm:grid-cols-[1fr_auto]">
                    <div>
                      <h3 className="font-sans text-2xl font-light tracking-[-0.02em]">{pkg.name}</h3>
                      <p className="mt-1 font-serif text-base text-muted-foreground">{pkg.tagline}</p>
                      <p className="mt-3 font-sans text-sm text-muted-foreground">
                        {pkg.coverage}, {pkg.photographers} {pkg.photographers === 1 ? "photographer" : "photographers"}
                      </p>
                    </div>
                    <div className="flex flex-col gap-3 sm:items-end">
                      <p className="font-sans text-sm text-muted-foreground">
                        From <span className="text-2xl font-light text-foreground tabular-nums">{formatPrice(pkg.price)}</span>
                      </p>
                      <Link href="/weddings/enquire" className={textLink}>
                        Enquire about {pkg.name}
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link
                  href="/weddings/enquire"
                  className="inline-flex min-h-12 items-center bg-foreground px-7 font-sans text-sm text-background transition-colors duration-300 hover:bg-[var(--umber)]"
                >
                  Check your date
                </Link>
                <Link href="/weddings/packages" className={textLink}>
                  Compare collections
                </Link>
              </div>
            </div>
          </div>
        </Hour>
      </ScrollFocus>
    </TheDay>
  );
}
