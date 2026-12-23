import Link from "next/link";
import { HorizontalScroller } from "@/components/galleries/horizontal-scroller";
import { Photo } from "@/components/shared/photo";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Category, PortfolioProject } from "@/types/portfolio";

interface FeaturedProjectsProps {
  projects: PortfolioProject[];
  categories: Category[];
}

/**
 * Alternating frame widths give the track a rhythm instead of a uniform card row.
 * On desktop the section is pinned at exactly 100svh, so widths are also capped by
 * viewport height: a 2:3 portrait at 28vw would overflow a short, wide screen.
 */
const WIDTHS = [
  "w-[80vw] sm:w-[58vw] lg:w-[min(46vw,82svh)]",
  "w-[68vw] sm:w-[40vw] lg:w-[min(28vw,40svh)]",
  "w-[80vw] sm:w-[52vw] lg:w-[min(38vw,72svh)]",
];

export function FeaturedProjects({ projects, categories }: FeaturedProjectsProps) {
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  return (
    <HorizontalScroller
      label="Selected work"
      className="bg-background py-20 sm:py-24 lg:flex lg:h-[100svh] lg:flex-col lg:justify-center lg:py-0"
      trackClassName="items-end px-[clamp(1.25rem,4vw,4rem)]"
      header={
        <div className="shell mb-10 flex items-end justify-between gap-6 lg:mb-14">
          <h2 className="font-display text-display-md">Selected work</h2>
          <Link href="/portfolio" className="link-underline shrink-0 font-sans text-sm text-brand">
            All projects
          </Link>
        </div>
      }
    >
      {projects.map((project, index) => {
        const category = categoryById.get(project.categoryId);
        const portrait = index % 3 === 1;
        const image = portrait ? (project.gallery.find((g) => g.height > g.width) ?? project.coverImage) : project.coverImage;
        return (
          <article key={project.id} className={cn("shrink-0 snap-start", WIDTHS[index % WIDTHS.length])}>
            <Link href={`/portfolio/${category?.slug ?? "work"}/${project.slug}`} className="group/proj block">
              <div className="overflow-hidden">
                <Photo
                  image={image}
                  sizes="(min-width: 1024px) 46vw, 80vw"
                  className="transition-transform duration-[1.2s] ease-cinema group-hover/proj:scale-[1.03]"
                />
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-4 font-sans">
                <h3 className="font-display text-2xl transition-colors group-hover/proj:text-brand sm:text-3xl">
                  {project.title}
                </h3>
                <p className="shrink-0 text-xs text-muted-foreground tabular-nums">{formatDate(project.date, "month")}</p>
              </div>
              <p className="mt-1 font-sans text-sm text-muted-foreground">
                {category?.name}, {project.location}
              </p>
            </Link>
          </article>
        );
      })}
      <div className="flex w-[60vw] shrink-0 snap-start items-center justify-center sm:w-[30vw] lg:w-[22vw]">
        <Link href="/portfolio" className="group/all text-center font-display text-3xl sm:text-4xl">
          <span className="link-underline">See every project</span>
        </Link>
      </div>
    </HorizontalScroller>
  );
}
