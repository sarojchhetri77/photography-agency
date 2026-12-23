import { Marquee } from "@/components/animations/marquee";
import type { Metadata } from "next";
import { TestimonialCarousel } from "@/components/shared/testimonial-carousel";
import { MomentsGallery } from "@/components/wedding-site/home/moments-gallery";
import { StoryScroller } from "@/components/wedding-site/home/story-scroller";
import { WeddingHero } from "@/components/wedding-site/home/wedding-hero";
import {
  Films,
  PackagesPreview,
  Philosophy,
  PreWedding,
  WeddingCta,
  WeddingIntro,
} from "@/components/wedding-site/home/wedding-sections";
import { siteConfig } from "@/config/site";
import { packageService } from "@/features/packages/package.service";
import { settingsService } from "@/features/settings/settings.service";
import { testimonialService } from "@/features/testimonials/testimonial.service";
import { weddingService } from "@/features/weddings/wedding.service";
import { coupleNames } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import type { FilmAsset } from "@/types/media";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Wedding photography & films",
    description: siteConfig.wedding.description,
    path: "/weddings",
    site: "wedding",
  }),
  title: { absolute: `${siteConfig.wedding.name}, wedding photography & films` },
};

export default async function WeddingHomePage() {
  const [all, featured, preWedding, testimonials, packages, settings] = await Promise.all([
    weddingService.getAll(),
    weddingService.getFeatured(),
    weddingService.getPreWeddingImages(),
    testimonialService.getAll({ scope: "wedding" }),
    packageService.getAll(),
    settingsService.get(),
  ]);

  const hero = featured[0]!;
  const moments = all.flatMap((w) => [w.gallery[5], w.gallery[7], w.gallery[10]]).filter((m) => m !== undefined).slice(0, 15);
  const films = all.map((w) => w.film).filter((f): f is FilmAsset => Boolean(f));

  return (
    <>
      <WeddingHero
        image={hero.coverImage}
        headline="For the day, and every year after it"
        subline="Wedding photography and films for couples marrying across Europe and further afield."
        credit={{
          label: hero.coverImage.stock ? `Temporary stock image. See ${coupleNames(hero)}` : `${coupleNames(hero)}, ${hero.location}`,
          href: `/weddings/stories/${hero.slug}` }}
      />
      <WeddingIntro left={all[1]!.gallery[1]!} right={all[3]!.gallery[1]!} />
      <StoryScroller weddings={featured} />
      <MomentsGallery images={moments} />
      <Marquee
        items={["Ceremonies", "Portraits", "Films", "Celebrations", "Elopements"]}
        loop={46}
        className="py-12 text-[clamp(3rem,9vw,8rem)] font-light italic text-foreground/85"
      />
      <Philosophy image={all[0]!.gallery[10]!} />
      <PreWedding images={preWedding} />
      <Films films={films} />
      <section className="section-y-sm" aria-labelledby="wedding-testimonials-title">
        <div className="shell mx-auto max-w-4xl text-center">
          <h2 id="wedding-testimonials-title" className="sr-only">
            Kind words from couples
          </h2>
          <TestimonialCarousel
            testimonials={testimonials}
            className="justify-items-center"
            quoteClassName="italic font-light"
          />
        </div>
      </section>
      <PackagesPreview packages={packages} />
      <WeddingCta year={settings.bookingYear} accepting={settings.acceptingBookings} />
    </>
  );
}
