import type { Metadata } from "next";
import { Marquee } from "@/components/animations/marquee";
import { ScrollFocus } from "@/components/animations/scroll-focus";
import { AboutStudio } from "@/components/main-site/home/about-studio";
import { CategoryIndex } from "@/components/main-site/home/category-index";
import { FeaturedProjects } from "@/components/main-site/home/featured-projects";
import { InstagramStrip } from "@/components/main-site/home/instagram-strip";
import { ServicesList } from "@/components/main-site/home/services-list";
import { ThroughTheLens } from "@/components/main-site/home/through-the-lens";
import { ViewfinderHero } from "@/components/main-site/home/viewfinder-hero";
import { lensFeature } from "@/data/mock/media";
import { stockCameraProp } from "@/data/mock/stock";
import { StudioIntro } from "@/components/main-site/home/studio-intro";
import { WeddingPromo } from "@/components/main-site/home/wedding-promo";
import { TestimonialCarousel } from "@/components/shared/testimonial-carousel";
import { siteConfig } from "@/config/site";
import { portfolioService } from "@/features/portfolio/portfolio.service";
import { serviceService } from "@/features/services/service.service";
import { settingsService } from "@/features/settings/settings.service";
import { teamService } from "@/features/settings/team.service";
import { testimonialService } from "@/features/testimonials/testimonial.service";
import { weddingService } from "@/features/weddings/wedding.service";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: `${siteConfig.agency.name}, photography studio`,
    description: siteConfig.agency.description,
    path: "/",
  }),
  title: { absolute: `${siteConfig.agency.name}, photography studio` },
};

export default async function HomePage() {
  const [settings, categories, projects, featured, services, testimonials, posts, weddings, team] = await Promise.all([
    settingsService.get(),
    portfolioService.getCategories(),
    portfolioService.getAll(),
    portfolioService.getFeatured(),
    serviceService.getAll(),
    testimonialService.getAll({ scope: "agency" }),
    settingsService.getInstagramPosts(),
    weddingService.getFeatured(),
    teamService.getAll(),
  ]);

  const categoryOf = (id: string) => categories.find((c) => c.id === id);
  const heroFrames = featured.slice(0, 4).map((project) => ({
    image: project.coverImage,
    title: project.title,
    place: project.location,
    category: categoryOf(project.categoryId)?.name ?? "Selected work",
    href: `/portfolio/${categoryOf(project.categoryId)?.slug ?? "editorial"}/${project.slug}`,
  }));
  const countByCategory = new Map<string, number>();
  for (const project of projects) countByCategory.set(project.categoryId, (countByCategory.get(project.categoryId) ?? 0) + 1);

  const lens = projects.find((p) => p.slug === "the-quiet-hours" && p.status === "published") ?? featured[1];
  const makers = projects.find((p) => p.slug === "the-makers") ?? featured[1]!;
  const camera = stockCameraProp();
  const promoImages = [weddings[1]!.gallery[1]!, weddings[0]!.coverImage, weddings[2]!.gallery[3]!] as const;

  return (
    <>
      <ViewfinderHero
        frames={heroFrames}
        lines={["Every frame", "is a scene."]}
        intro={`${settings.agencyName} is a photography studio in ${settings.city}. Editorial, portrait, brand and interior work, planned like a film and shot with patience.`}
        primary={{ label: "See the work", href: "/portfolio" }}
        secondary={{ label: "start a project", href: "/contact" }}
      />
      <StudioIntro
        tall={makers.gallery[0]!}
        wide={{ ...makers.coverImage, caption: `${makers.title}, ${makers.location}` }}
        camera={lens ? camera : undefined}
      />
      {lens ? (
        <ThroughTheLens
          image={lensFeature}
          caption={lensFeature.caption!}
          href="/portfolio"
          camera={camera}
        />
      ) : null}
      <CategoryIndex categories={categories.map((c) => ({ ...c, projectCount: countByCategory.get(c.id) ?? 0 }))} />
      <FeaturedProjects projects={featured} categories={categories} />
      <Marquee
        items={categories.filter((c) => !c.externalHref).map((c) => c.name)}
        className="border-y border-line py-10 text-[clamp(3.5rem,11vw,10rem)] text-foreground/90"
      />
      <WeddingPromo images={[...promoImages]} />
      <ServicesList services={services} heading="How we can work together" />
      <AboutStudio team={team} city={settings.city} />
      <section className="section-y-sm border-t border-line" aria-labelledby="testimonials-title">
        <ScrollFocus className="shell grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <h2 id="testimonials-title" data-sf-lines="" className="font-display text-display-sm text-muted-foreground">
              Kind words
            </h2>
            <span data-sf-rule="" aria-hidden="true" className="mt-6 block h-px w-16 bg-brand" />
          </div>
          <div data-sf-item="" className="lg:col-span-8 lg:col-start-5">
            <TestimonialCarousel testimonials={testimonials} />
          </div>
        </ScrollFocus>
      </section>
      <InstagramStrip posts={posts} handle={settings.instagramHandle} url={settings.instagramUrl} />
    </>
  );
}
