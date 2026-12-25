import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ScrollFocus } from "@/components/animations/scroll-focus";
import { EditorialGallery } from "@/components/galleries/editorial-gallery";
import { ContactStrip } from "@/components/main-site/portfolio/contact-strip";
import { DevelopStrips } from "@/components/main-site/portfolio/develop-strips";
import { RollOpening } from "@/components/main-site/portfolio/roll-opening";
import { portfolioService } from "@/features/portfolio/portfolio.service";
import { STRIP, edgeNumber, rollOf } from "@/features/portfolio/roll";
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

/**
 * Every project page shares one prefetched shell: the placeholder below. The
 * project itself depends on the URL, so it reads `params` inside the Suspense
 * boundary and streams in, which keeps clicks from the light table instant
 * (reading `params` up here would tie the shell to a single project).
 */
export default function ProjectPage({ params }: PageProps<"/portfolio/[category]/[project]">) {
  return (
    <Suspense fallback={<ProjectPlaceholder />}>
      <Project params={params} />
    </Suspense>
  );
}

/** The opening stage while a project arrives: title and facts at the top, an unexposed strip at the bottom. */
function ProjectPlaceholder() {
  return (
    <article aria-busy="true" aria-label="Loading the project">
      <div className="shell flex h-[100svh] min-h-[640px] flex-col justify-between pt-28 pb-[clamp(2.5rem,8svh,5.5rem)] sm:pt-32">
        <div>
          <div className="h-3.5 w-20 bg-line" />
          <div className="mt-6 h-[clamp(2.5rem,min(8.5vw,13.5svh),8.5rem)] w-[min(38rem,80%)] bg-surface" />
          <div className="mt-10 flex gap-12 sm:gap-16">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-2.5">
                <div className="h-3 w-12 bg-line" />
                <div className="h-3.5 w-24 bg-line" />
              </div>
            ))}
          </div>
        </div>
        <div className="aspect-[7.6/1] bg-surface" />
      </div>
    </article>
  );
}

async function Project({ params }: Pick<PageProps<"/portfolio/[category]/[project]">, "params">) {
  const data = await load(params);
  if (!data) notFound();
  const { category, project } = data;

  const [all, categories] = await Promise.all([portfolioService.getAll(), portfolioService.getCategories()]);
  const next = all[(all.findIndex((p) => p.id === project.id) + 1) % all.length]!;
  const nextCategory = categories.find((c) => c.id === next.categoryId);
  const nextHref = `/portfolio/${nextCategory?.slug ?? "work"}/${next.slug}`;

  const roll = rollOf(project);
  const strips = Array.from({ length: Math.ceil(roll.frames.length / STRIP) }, (_, i) => i * STRIP);
  // The gallery is the roll without its select, so frame numbers skip the one enlarged at the top.
  const frames = project.gallery.map((_, i) => edgeNumber(roll, i < roll.select ? i : i + 1));

  const facts = [
    { label: "Client", value: project.client },
    { label: "Location", value: project.location },
    { label: "Date", value: formatDate(project.date, "month") },
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact.value));

  return (
    <article>
      {/* The opening pins, so it needs a parent of its own for the pin spacer. */}
      <div>
        <RollOpening
          title={project.title}
          category={{ name: category.name, href: `/portfolio/${category.slug}` }}
          facts={facts}
          roll={roll}
        />
      </div>

      <ScrollFocus className="shell grid gap-14 py-24 sm:py-32 lg:grid-cols-12 lg:gap-10 lg:py-40">
        <div className="lg:col-span-7 lg:col-start-5 lg:row-start-1">
          <p data-sf-lines="" className="font-display text-[clamp(1.75rem,3.2vw,3rem)] leading-[1.15] text-balance">
            {project.summary}
          </p>
          <div className="mt-10 max-w-[62ch] space-y-6 font-sans text-lg leading-relaxed text-pretty text-muted-foreground">
            {project.story.map((paragraph) => (
              <p key={paragraph.slice(0, 32)} data-sf-item="">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
        {project.credits.length > 0 ? (
          <section aria-label="Credits" className="self-start lg:sticky lg:top-32 lg:col-span-3 lg:row-start-1">
            <dl className="grid grid-cols-2 gap-6 font-sans text-sm sm:grid-cols-3 lg:grid-cols-1">
              {project.credits.map((credit) => (
                <div key={credit.role}>
                  <dt className="text-muted-foreground">{credit.role}</dt>
                  <dd className="mt-1">{credit.name}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}
      </ScrollFocus>

      <section aria-labelledby="roll-title">
        <div className="shell">
          <div className="flex items-baseline justify-between gap-6">
            <h2 id="roll-title" className="font-display text-display-md">
              The roll
            </h2>
            <p className="font-sans text-sm text-muted-foreground tabular-nums">{roll.frames.length} frames</p>
          </div>
          <DevelopStrips className="mt-8 space-y-2 sm:mt-10 sm:space-y-3">
            {strips.map((start) => (
              <ContactStrip key={start} roll={roll} start={start} linkFrames sizes="16vw" />
            ))}
          </DevelopStrips>
        </div>
        <div className="pt-20 sm:pt-28 lg:pt-36">
          <EditorialGallery images={project.gallery} frames={frames} label={`${project.title} gallery`} />
        </div>
      </section>

      <nav aria-label="Next project" className="mt-28 sm:mt-36">
        <div className="shell pb-24 sm:pb-32">
          <div className="border-t border-line pt-10 sm:pt-14">
            <p className="font-sans text-sm text-muted-foreground">Next project</p>
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3">
              <Link href={nextHref} className="font-display text-display-lg text-balance transition-colors duration-300 hover:text-brand">
                {next.title}
              </Link>
              <p className="font-sans text-sm text-muted-foreground">
                {[nextCategory?.name, formatDate(next.date, "month")].filter(Boolean).join(", ")}
              </p>
            </div>
            <DevelopStrips className="mt-10 sm:mt-12">
              <ContactStrip roll={rollOf(next)} href={nextHref} sizes="16vw" />
            </DevelopStrips>
          </div>
        </div>
      </nav>
    </article>
  );
}
