import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CategoryNav } from "@/components/main-site/category-nav";
import { LightTable } from "@/components/main-site/portfolio/light-table";
import { PageIntro } from "@/components/shared/page-intro";
import { countByCategory, portfolioService } from "@/features/portfolio/portfolio.service";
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

  const [categories, published] = await Promise.all([portfolioService.getCategories(), portfolioService.getAll()]);
  const projects = published.filter((project) => project.categoryId === category.id);

  return (
    <>
      <PageIntro title={category.name} lead={<p>{category.description}</p>} />
      <CategoryNav categories={categories} counts={countByCategory(published)} activeSlug={category.slug} />
      <div className="pt-10 sm:pt-14">
        <LightTable projects={projects} categories={categories} />
      </div>
    </>
  );
}
