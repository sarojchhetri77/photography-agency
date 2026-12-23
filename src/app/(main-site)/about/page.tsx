import type { Metadata } from "next";
import { ParallaxFrame } from "@/components/animations/parallax";
import { RevealImage } from "@/components/animations/reveal-image";
import { SplitReveal } from "@/components/animations/split-reveal";
import { ContactCta } from "@/components/main-site/contact-cta";
import { PageIntro } from "@/components/shared/page-intro";
import { Photo } from "@/components/shared/photo";
import { TestimonialCarousel } from "@/components/shared/testimonial-carousel";
import { portfolioService } from "@/features/portfolio/portfolio.service";
import { settingsService } from "@/features/settings/settings.service";
import { teamService } from "@/features/settings/team.service";
import { testimonialService } from "@/features/testimonials/testimonial.service";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "About the studio",
  description: "Who we are, how we work and what we believe a photograph should do.",
  path: "/about",
});

const PRINCIPLES = [
  {
    title: "Story before frames",
    text: "We plan a sequence, not a shot list. Each project has a beginning, a middle and an end, even a single portrait.",
  },
  {
    title: "Wait for the light",
    text: "We schedule around the sun, not the other way round. It's the cheapest production value there is.",
  },
  {
    title: "Small crew, calm set",
    text: "Fewer people means more trust. The photographs are better when nobody in front of the camera is performing for a room.",
  },
  {
    title: "Finished by hand",
    text: "Every delivered frame is graded and retouched individually, never batch-processed.",
  },
];

export default async function AboutPage() {
  const [settings, team, testimonials, featured] = await Promise.all([
    settingsService.get(),
    teamService.getAll(),
    testimonialService.getAll({ scope: "agency" }),
    portfolioService.getFeatured(),
  ]);
  const studioImage = featured[1]?.coverImage ?? featured[0]!.coverImage;

  return (
    <>
      <PageIntro
        title="We make photographs that feel like scenes from a film"
        lead={
          <p>
            {settings.agencyName} is a photography studio in {settings.city}. We work with editors, brands, architects and
            families who care how they are seen.
          </p>
        }
      />

      <ParallaxFrame className="aspect-[4/3] sm:aspect-[21/9]" speed={6}>
        <Photo image={studioImage} sizes="100vw" layout="fill" label="minimal" />
      </ParallaxFrame>

      <section className="section-y" aria-labelledby="approach-title">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="approach-title" className="font-display text-display-md lg:sticky lg:top-28">
              How we work
            </h2>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <SplitReveal>
              <p className="font-display text-display-sm">
                Every commission starts with a conversation and a written treatment. By the time we arrive on set, the
                day already has a shape, so we can spend it noticing things.
              </p>
            </SplitReveal>
            <dl className="mt-16 space-y-10 font-sans">
              {PRINCIPLES.map((principle) => (
                <div key={principle.title} className="border-t border-line pt-6">
                  <dt className="font-display text-2xl">{principle.title}</dt>
                  <dd className="mt-3 text-lg leading-relaxed text-muted-foreground">{principle.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="section-y-sm border-t border-line" aria-labelledby="team-title">
        <div className="shell">
          <h2 id="team-title" className="font-display text-display-md">
            The studio
          </h2>
          <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-8 lg:grid-cols-4">
            {team.map((member, index) => (
              <li key={member.id} className={cn(index % 2 === 1 && "mt-12 lg:mt-24")}>
                <RevealImage delay={index * 0.08}>
                  <Photo image={member.portrait} sizes="(min-width: 1024px) 22vw, 45vw" label="minimal" />
                </RevealImage>
                <h3 className="mt-5 font-display text-xl sm:text-2xl">{member.role}</h3>
                <p className="mt-1 font-sans text-sm text-muted-foreground">{member.name}</p>
                <p className="mt-3 font-sans text-sm leading-relaxed text-muted-foreground">{member.bio}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-y-sm border-t border-line" aria-labelledby="about-testimonials-title">
        <div className="shell grid gap-10 lg:grid-cols-12">
          <h2 id="about-testimonials-title" className="font-display text-display-sm text-muted-foreground lg:col-span-3">
            In their words
          </h2>
          <TestimonialCarousel testimonials={testimonials} className="lg:col-span-8 lg:col-start-5" />
        </div>
      </section>

      <ContactCta email={settings.contactEmail} responseTime={settings.responseTime} />
    </>
  );
}
