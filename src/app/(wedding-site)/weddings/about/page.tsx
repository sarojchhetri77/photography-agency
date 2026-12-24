import type { Metadata } from "next";
import { ParallaxFrame } from "@/components/animations/parallax";
import { RevealImage } from "@/components/animations/reveal-image";
import { Photo } from "@/components/shared/photo";
import { PageHead, Part, type } from "@/components/wedding-site/page-parts";
import { settingsService } from "@/features/settings/settings.service";
import { teamService } from "@/features/settings/team.service";
import { testimonialService } from "@/features/testimonials/testimonial.service";
import { weddingService } from "@/features/weddings/wedding.service";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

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
  const wide = weddings[3]?.coverImage ?? weddings[0]!.coverImage;
  const belief = weddings[1]?.gallery[7] ?? weddings[0]!.coverImage;

  return (
    <>
      <PageHead
        note={`Based in ${settings.city}`}
        title="Two photographers who would rather watch than direct."
        lead={
          <p>
            {settings.weddingName} is the wedding studio of {settings.agencyName}. We bring an editorial eye and a documentary habit to
            weddings wherever they happen.
          </p>
        }
      />

      <ParallaxFrame className="aspect-[4/3] sm:aspect-[21/9]" speed={6}>
        <Photo image={wide} sizes="100vw" layout="fill" label="minimal" />
      </ParallaxFrame>

      <Part id="photographers-title" title="Your photographers" aside="The same two people from the first call to the last photograph">
        <ul className="grid gap-14 sm:grid-cols-2 sm:gap-10 lg:gap-16">
          {photographers.map((member, index) => (
            <li key={member.id} className={index === 1 ? "sm:mt-24" : undefined}>
              <RevealImage delay={index * 0.1}>
                <Photo image={member.portrait} sizes="(min-width: 1024px) 34vw, (min-width: 640px) 45vw, 100vw" label="minimal" />
              </RevealImage>
              <h3 className="mt-6 font-sans text-2xl font-light tracking-[-0.02em]">{member.role}</h3>
              <p className="mt-1 font-sans text-sm text-muted-foreground">{member.name}</p>
              <p className={cn(type.body, "mt-4 max-w-[44ch]")}>{member.bio}</p>
            </li>
          ))}
        </ul>
      </Part>

      <Part id="belief-title" title="What we believe">
        <div className="grid gap-12 lg:grid-cols-10 lg:items-start lg:gap-10">
          <div className="lg:col-span-6">
            <blockquote>
              <p className="max-w-[26ch] font-serif text-[clamp(1.75rem,3vw,2.625rem)] leading-[1.3] text-balance">
                &ldquo;We would rather miss a posed group than the look on your father&rsquo;s face.&rdquo;
              </p>
            </blockquote>
            <div className={cn(type.body, "mt-10 max-w-[48ch] space-y-5")}>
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
          <div className="lg:col-span-4">
            <RevealImage>
              <Photo image={belief} sizes="(min-width: 1024px) 28vw, 100vw" label="none" />
            </RevealImage>
          </div>
        </div>
      </Part>

      {testimonials.length ? (
        <Part id="couples-title" title="From our couples" className="pb-[clamp(5rem,10vw,8rem)]">
          <ul className="grid gap-x-10 gap-y-14 sm:grid-cols-2">
            {testimonials.map((word) => (
              <li key={word.id}>
                <figure className="max-w-[40ch]">
                  <blockquote>
                    <p className="font-serif text-[clamp(1.25rem,1.8vw,1.5rem)] leading-[1.5]">&ldquo;{word.quote}&rdquo;</p>
                  </blockquote>
                  <figcaption className="mt-4 font-sans text-sm text-muted-foreground">{word.context}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </Part>
      ) : null}
    </>
  );
}
