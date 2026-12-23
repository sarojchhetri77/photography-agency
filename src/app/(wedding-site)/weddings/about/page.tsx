import type { Metadata } from "next";
import { ParallaxFrame } from "@/components/animations/parallax";
import { RevealImage } from "@/components/animations/reveal-image";
import { Photo } from "@/components/shared/photo";
import { TestimonialCarousel } from "@/components/shared/testimonial-carousel";
import { Philosophy, WeddingCta } from "@/components/wedding-site/home/wedding-sections";
import { WeddingPageIntro } from "@/components/wedding-site/wedding-intro";
import { settingsService } from "@/features/settings/settings.service";
import { teamService } from "@/features/settings/team.service";
import { testimonialService } from "@/features/testimonials/testimonial.service";
import { weddingService } from "@/features/weddings/wedding.service";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About us",
  description: "The photographers behind Saki Weddings, and how we approach your wedding day.",
  path: "/weddings/about",
  site: "wedding",
});

export default async function WeddingAboutPage() {
  const [team, weddings, testimonials, settings] = await Promise.all([
    teamService.getAll(),
    weddingService.getAll(),
    testimonialService.getAll({ scope: "wedding" }),
    settingsService.get(),
  ]);
  const photographers = team.slice(0, 2);

  return (
    <>
      <WeddingPageIntro
        title="Hello, we're glad you're here"
        lead={
          <p>
            {settings.weddingName} is the wedding studio of {settings.agencyName}. We bring an editorial eye and a
            documentary heart to weddings wherever they happen.
          </p>
        }
      />

      <ParallaxFrame className="aspect-[4/3] sm:aspect-[21/9]" speed={6}>
        <Photo image={weddings[3]?.coverImage ?? weddings[0]!.coverImage} sizes="100vw" layout="fill" label="minimal" />
      </ParallaxFrame>

      <section className="shell section-y" aria-labelledby="photographers-title">
        <h2 id="photographers-title" className="text-center font-display text-display-md italic font-light">
          Your photographers
        </h2>
        <div className="mx-auto mt-16 grid max-w-5xl gap-16 sm:grid-cols-2 sm:gap-12 lg:gap-20">
          {photographers.map((member, index) => (
            <article key={member.id} className={index === 1 ? "sm:mt-24" : undefined}>
              <RevealImage delay={index * 0.1}>
                <Photo image={member.portrait} sizes="(min-width: 640px) 40vw, 100vw" label="minimal" />
              </RevealImage>
              <h3 className="mt-6 font-display text-3xl italic">{member.role}</h3>
              <p className="mt-1 font-sans text-sm text-muted-foreground">{member.name}</p>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{member.bio}</p>
            </article>
          ))}
        </div>
      </section>

      <Philosophy image={weddings[1]!.gallery[7]!} />

      <section className="section-y-sm" aria-labelledby="about-wedding-testimonials">
        <div className="shell mx-auto max-w-4xl text-center">
          <h2 id="about-wedding-testimonials" className="mb-12 font-display text-display-sm italic text-muted-foreground">
            From our couples
          </h2>
          <TestimonialCarousel testimonials={testimonials} className="justify-items-center" quoteClassName="italic font-light" />
        </div>
      </section>

      <WeddingCta year={settings.bookingYear} accepting={settings.acceptingBookings} />
    </>
  );
}
