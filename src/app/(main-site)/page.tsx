import type { Metadata } from "next";
import { Marquee } from "@/components/animations/marquee";
import { AboutStudio } from "@/components/main-site/home/about-studio";
import { CategoryIndex } from "@/components/main-site/home/category-index";
import { FeaturedProjects } from "@/components/main-site/home/featured-projects";
import { InstagramStrip } from "@/components/main-site/home/instagram-strip";
import { KindWords } from "@/components/main-site/home/kind-words";
import { ServicesList } from "@/components/main-site/home/services-list";
import { Showreel } from "@/components/main-site/home/showreel";
import { ThroughTheLens } from "@/components/main-site/home/through-the-lens";
import { ViewfinderHero } from "@/components/main-site/home/viewfinder-hero";
import { lensFeature, showreel } from "@/data/mock/media";
import { stockCameraProp } from "@/data/mock/stock";
import { StudioIntro } from "@/components/main-site/home/studio-intro";
import { WeddingPromo } from "@/components/main-site/home/wedding-promo";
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
  // Kind words: up to three featured quotes, each beside a photograph from its shoot; the rest drift past as cards.
  const projectFor = (id?: string) => projects.find((p) => p.id === id && p.status === "published");
  const featuredWords = testimonials
    .filter((t) => t.featured)
    .slice(0, 3)
    .flatMap((t) => {
      const project = projectFor(t.projectId);
      if (!project) return [];
      const category = categoryOf(project.categoryId);
      return [
        {
          ...t,
          image: project.coverImage,
          project: { title: project.title, place: project.location, href: `/portfolio/${category?.slug ?? "editorial"}/${project.slug}` },
        },
      ];
    });
  const moreWords = testimonials.filter((t) => !featuredWords.some((f) => f.id === t.id));
  const promoImages = [weddings[1]!.gallery[1]!, weddings[0]!.coverImage, weddings[2]!.gallery[3]!] as const;

  // A plain wrapper as the route's first DOM node. The hero pins, and GSAP moves a pinned element into a
  // .pin-spacer; Next keeps visited routes alive (React Activity) and inserts a sibling route before this
  // one's first node, so that node must be one GSAP never moves, or React throws "insertBefore … not a child".
  return (
    <div>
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
      {lens ? <ThroughTheLens image={lensFeature} caption={lensFeature.caption!} href="/portfolio" camera={camera} /> : null}
      <CategoryIndex categories={categories.map((c) => ({ ...c, projectCount: countByCategory.get(c.id) ?? 0 }))} />
      <FeaturedProjects projects={featured} categories={categories} />
      <Marquee
        items={categories.filter((c) => !c.externalHref).map((c) => c.name)}
        className="border-y border-line py-10 text-[clamp(3.5rem,11vw,10rem)] text-foreground/90"
      />
      <Showreel film={showreel} />
      <WeddingPromo images={[...promoImages]} />
      <ServicesList services={services} heading="How we can work together" />
      <AboutStudio team={team} city={settings.city} />
      <KindWords featured={featuredWords} more={moreWords} />
      <InstagramStrip posts={posts} handle={settings.instagramHandle} url={settings.instagramUrl} />
    </div>
  );
}
