import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CategoryNav } from "@/components/main-site/category-nav";
import { ContactCta } from "@/components/main-site/contact-cta";
import { ProjectIndex } from "@/components/main-site/project-index";
import { PageIntro } from "@/components/shared/page-intro";
import { portfolioService } from "@/features/portfolio/portfolio.service";
import { settingsService } from "@/features/settings/settings.service";
import { pageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const categories = await portfolioService.getCategories();
  return categories.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({ params }: PageProps<"/portfolio/[category]">): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await portfolioService.getCategoryBySlug(slug);
  if (!category) return {};
  return pageMetadata({
    title: `${category.name} photography`,
    description: category.description,
    path: `/portfolio/${category.slug}`,
  });
}

export default async function CategoryPage({ params }: PageProps<"/portfolio/[category]">) {
  const { category: slug } = await params;
  const category = await portfolioService.getCategoryBySlug(slug);
  if (!category) notFound();
  if (category.externalHref) redirect(category.externalHref);

  const [categories, projects, settings] = await Promise.all([
    portfolioService.getCategories(),
    portfolioService.getAll({ categoryId: category.id, status: "published" }),
    settingsService.get(),
  ]);

  return (
    <>
      <PageIntro title={category.name} lead={<p>{category.description}</p>} />
      <CategoryNav categories={categories} activeSlug={category.slug} />
      <div className="pt-20 sm:pt-28">
        <ProjectIndex projects={projects} categories={categories} />
      </div>
      <ContactCta email={settings.contactEmail} responseTime={settings.responseTime} />
    </>
  );
}
