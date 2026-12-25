import type { Metadata } from "next";
import { CategoryNav } from "@/components/main-site/category-nav";
import { LightTable } from "@/components/main-site/portfolio/light-table";
import { PageIntro } from "@/components/shared/page-intro";
import { countByCategory, portfolioService } from "@/features/portfolio/portfolio.service";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Portfolio",
  description: "Editorial, portrait, brand, event and interior photography: selected projects from the studio.",
  path: "/portfolio",
});

export default async function PortfolioPage() {
  const [categories, projects] = await Promise.all([portfolioService.getCategories(), portfolioService.getAll()]);

  return (
    <>
      <PageIntro
        title="Selected work"
        lead={
          <p>
            Commissions and personal projects, most recent first. Each strip is a few frames from the shoot, with the one we chose marked.
          </p>
        }
      />
      <CategoryNav categories={categories} counts={countByCategory(projects)} />
      <div className="pt-10 sm:pt-14">
        <LightTable projects={projects} categories={categories} />
      </div>
    </>
  );
}
