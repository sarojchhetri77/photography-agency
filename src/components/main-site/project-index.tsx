import Link from "next/link";
import { RevealImage } from "@/components/animations/reveal-image";
import { Photo } from "@/components/shared/photo";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Category, PortfolioProject } from "@/types/portfolio";

/**
 * Editorial project index. Rows cycle through four compositions (wide left,
 * narrow right, centred, offset pair) so the page reads like a magazine
 * contents spread rather than a card grid.
 */
const LAYOUTS = [
  { frame: "lg:col-span-7", text: "lg:col-span-4 lg:col-start-9 lg:self-end" },
  { frame: "lg:col-span-5 lg:col-start-7 lg:order-2", text: "lg:col-span-4 lg:col-start-2 lg:order-1 lg:self-center" },
  { frame: "lg:col-span-8 lg:col-start-3", text: "lg:col-span-6 lg:col-start-3" },
  { frame: "lg:col-span-4 lg:col-start-2", text: "lg:col-span-5 lg:col-start-7 lg:self-center" },
];

export function ProjectIndex({ projects, categories }: { projects: PortfolioProject[]; categories: Category[] }) {
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  if (projects.length === 0) {
    return (
      <div className="shell py-24">
        <p className="max-w-md text-body-lg text-muted-foreground">
          No published projects here yet. Explore the rest of the portfolio while this category is being curated.
        </p>
        <Link href="/portfolio" className="link-underline mt-6 inline-block font-sans text-sm text-brand">
          Back to all work
        </Link>
      </div>
    );
  }

  return (
    <ol className="shell space-y-24 pb-24 sm:space-y-32 lg:space-y-40">
      {projects.map((project, index) => {
        const layout = LAYOUTS[index % LAYOUTS.length]!;
        const category = categoryById.get(project.categoryId);
        const href = `/portfolio/${category?.slug ?? "work"}/${project.slug}`;
        const portraitSlot = index % LAYOUTS.length === 1 || index % LAYOUTS.length === 3;
        const image = portraitSlot ? (project.gallery.find((g) => g.height > g.width) ?? project.coverImage) : project.coverImage;
        return (
          <li key={project.id}>
            <article className="grid gap-6 lg:grid-cols-12 lg:gap-10">
              <Link href={href} className={cn("group/proj block overflow-hidden", layout.frame)} tabIndex={-1} aria-hidden="true">
                <RevealImage>
                  <Photo
                    image={image}
                    sizes="(min-width: 1024px) 60vw, 100vw"
                    className="transition-transform duration-[1.4s] ease-cinema group-hover/proj:scale-[1.03]"
                  />
                </RevealImage>
              </Link>
              <div className={cn("font-sans", layout.text)}>
                <p className="text-sm text-muted-foreground">
                  {category?.name}, {formatDate(project.date, "month")}
                </p>
                <h2 className="mt-3 font-display text-display-md">
                  <Link href={href} className="transition-colors hover:text-brand">
                    {project.title}
                  </Link>
                </h2>
                <p className="mt-4 max-w-md text-muted-foreground">{project.summary}</p>
                <p className="mt-4 text-sm">
                  {project.client ? `${project.client}, ` : ""}
                  {project.location}
                </p>
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
