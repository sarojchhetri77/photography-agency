import type { Metadata } from "next";
import { CategoryNav } from "@/components/main-site/category-nav";
import { ContactCta } from "@/components/main-site/contact-cta";
import { ProjectIndex } from "@/components/main-site/project-index";
import { PageIntro } from "@/components/shared/page-intro";
import { portfolioService } from "@/features/portfolio/portfolio.service";
import { settingsService } from "@/features/settings/settings.service";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Portfolio",
  description: "Editorial, portrait, brand, event and interior photography: selected projects from the studio.",
  path: "/portfolio",
});

export default async function PortfolioPage() {
  const [categories, projects, settings] = await Promise.all([
    portfolioService.getCategories(),
    portfolioService.getAll(),
    settingsService.get(),
  ]);

  return (
    <>
      <PageIntro
        title="Selected work"
        lead={<p>Commissions and personal projects, most recent first. Each one is a short story told in a sequence of frames.</p>}
      />
      <CategoryNav categories={categories} />
      <div className="pt-20 sm:pt-28">
        <ProjectIndex projects={projects} categories={categories} />
      </div>
      <ContactCta email={settings.contactEmail} responseTime={settings.responseTime} />
    </>
  );
}
