import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ParallaxFrame } from "@/components/animations/parallax";
import { SplitReveal } from "@/components/animations/split-reveal";
import { EditorialGallery } from "@/components/galleries/editorial-gallery";
import { Photo } from "@/components/shared/photo";
import { portfolioService } from "@/features/portfolio/portfolio.service";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const [categories, projects] = await Promise.all([portfolioService.getCategories(), portfolioService.getAll()]);
  const slugById = new Map(categories.map((c) => [c.id, c.slug]));
  return projects.map((project) => ({ category: slugById.get(project.categoryId) ?? "work", project: project.slug }));
}

async function load(params: PageProps<"/portfolio/[category]/[project]">["params"]) {
  const { category: categorySlug, project: projectSlug } = await params;
  const [category, project] = await Promise.all([
    portfolioService.getCategoryBySlug(categorySlug),
    portfolioService.getBySlug(projectSlug),
  ]);
  if (!category || !project || project.categoryId !== category.id) return null;
  return { category, project };
}

export async function generateMetadata({ params }: PageProps<"/portfolio/[category]/[project]">): Promise<Metadata> {
  const data = await load(params);
  if (!data) return {};
  return pageMetadata({
    title: data.project.title,
    description: data.project.summary,
    path: `/portfolio/${data.category.slug}/${data.project.slug}`,
  });
}

export default async function ProjectPage({ params }: PageProps<"/portfolio/[category]/[project]">) {
  const data = await load(params);
  if (!data) notFound();
  const { category, project } = data;

  const all = await portfolioService.getAll();
  const position = all.findIndex((p) => p.id === project.id);
  const next = all[(position + 1) % all.length]!;
  const categories = await portfolioService.getCategories();
  const nextCategory = categories.find((c) => c.id === next.categoryId);

  const facts = [
    { label: "Client", value: project.client },
    { label: "Discipline", value: category.name },
    { label: "Location", value: project.location },
    { label: "Date", value: formatDate(project.date, "month") },
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact.value));

  return (
    <article>
      <header className="shell pt-36 pb-12 sm:pt-44">
        <p className="mb-6 font-sans text-sm text-muted-foreground">
          <Link href={`/portfolio/${category.slug}`} className="link-underline">
            {category.name}
          </Link>
        </p>
        <SplitReveal>
          <h1 className="font-display text-display-xl">{project.title}</h1>
        </SplitReveal>
      </header>

      <ParallaxFrame className="aspect-[4/3] sm:aspect-[16/9] lg:aspect-[2.35/1]" speed={6}>
        <Photo image={project.coverImage} sizes="100vw" preload layout="fill" />
      </ParallaxFrame>

      <div className="shell grid gap-12 py-20 sm:py-28 lg:grid-cols-12">
        <dl className="grid grid-cols-2 gap-6 self-start font-sans text-sm lg:col-span-3 lg:grid-cols-1">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-muted-foreground">{fact.label}</dt>
              <dd className="mt-1">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <div className="lg:col-span-7 lg:col-start-5">
          <p className="font-display text-display-sm text-balance">{project.summary}</p>
          <div className="mt-10 space-y-6 font-sans text-lg leading-relaxed text-muted-foreground">
            {project.story.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>

      <section aria-label={`${project.title} gallery`}>
        <EditorialGallery images={project.gallery} label={`${project.title} gallery`} />
      </section>

      {project.credits.length > 0 ? (
        <section className="shell mt-24 border-t border-line pt-10 font-sans" aria-labelledby="credits-title">
          <h2 id="credits-title" className="text-sm text-muted-foreground">
            Credits
          </h2>
          <dl className="mt-6 grid gap-6 text-sm sm:grid-cols-3">
            {project.credits.map((credit) => (
              <div key={credit.role}>
                <dt className="text-muted-foreground">{credit.role}</dt>
                <dd className="mt-1">{credit.name}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <nav aria-label="Next project" className="mt-24 border-t border-line">
        <Link
          href={`/portfolio/${nextCategory?.slug ?? "work"}/${next.slug}`}
          className="group/next shell grid gap-8 py-20 sm:py-28 lg:grid-cols-12 lg:items-center"
        >
          <div className="lg:col-span-6">
            <p className="font-sans text-sm text-muted-foreground">Next project</p>
            <p className="mt-4 font-display text-display-lg transition-colors group-hover/next:text-brand">{next.title}</p>
          </div>
          <div className="overflow-hidden lg:col-span-5 lg:col-start-8">
            <Photo
              image={next.coverImage}
              sizes="(min-width: 1024px) 40vw, 100vw"
              label="minimal"
              className="transition-transform duration-[1.4s] ease-cinema group-hover/next:scale-[1.04]"
            />
          </div>
        </Link>
      </nav>
    </article>
  );
}
