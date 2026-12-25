import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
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

/**
 * Every category shares one prefetched shell: the placeholder below. The
 * category reads `params` inside the Suspense boundary, which keeps clicks on
 * the category links instant.
 */
export default function CategoryPage({ params }: PageProps<"/portfolio/[category]">) {
  return (
    <Suspense fallback={<CategoryPlaceholder />}>
      <CategoryTable params={params} />
    </Suspense>
  );
}

/** The page's shape while a category arrives: title, lead, the row of links and the first strips. */
function CategoryPlaceholder() {
  return (
    <div aria-busy="true" aria-label="Loading projects" className="shell min-h-[100svh] pt-36 sm:pt-44">
      <div className="h-[clamp(2.75rem,6.5vw,6.5rem)] w-[min(26rem,70%)] bg-surface" />
      <div className="mt-8 h-5 w-[min(38rem,90%)] bg-line" />
      <div className="mt-24 h-px bg-line" />
      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="h-8 w-48 bg-line" />
          <div className="aspect-[7.4/1] bg-surface" />
        </div>
        <div className="aspect-[3/2] bg-surface" />
      </div>
    </div>
  );
}

async function CategoryTable({ params }: Pick<PageProps<"/portfolio/[category]">, "params">) {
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
