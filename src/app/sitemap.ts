import type { MetadataRoute } from "next";
import { mainCta, mainNav, weddingCta, weddingNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { portfolioService } from "@/features/portfolio/portfolio.service";
import { weddingService } from "@/features/weddings/wedding.service";

/** Every public page of both sites. Drafts stay out: the services return published work only. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, projects, weddings] = await Promise.all([
    portfolioService.getCategories(),
    portfolioService.getAll(),
    weddingService.getAll(),
  ]);
  const slugOf = new Map(categories.map((category) => [category.id, category.slug]));

  const paths = [
    "/",
    ...[...mainNav, mainCta, ...weddingNav, weddingCta].map((item) => item.href),
    // Weddings is listed as a category but lives on its own site.
    ...categories.filter((category) => !category.externalHref).map((category) => `/portfolio/${category.slug}`),
    ...projects.map((project) => `/portfolio/${slugOf.get(project.categoryId) ?? "work"}/${project.slug}`),
    ...weddings.map((wedding) => `/weddings/stories/${wedding.slug}`),
  ];
  return [...new Set(paths)].map((path) => ({ url: new URL(path, siteConfig.url).href }));
}
