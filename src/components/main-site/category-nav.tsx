import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/portfolio";

interface CategoryNavProps {
  categories: Category[];
  /** Published projects per category id, for the counts beside each name. */
  counts: Record<string, number>;
  activeSlug?: string;
}

/** Category filter rendered as real links (deep-linkable, works without JS). */
export function CategoryNav({ categories, counts, activeSlug }: CategoryNavProps) {
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const items = [
    { slug: undefined, name: "All work", href: "/portfolio", count: total, external: false },
    ...categories.map((c) => ({
      slug: c.slug,
      name: c.name,
      href: c.externalHref ?? `/portfolio/${c.slug}`,
      count: c.externalHref ? undefined : (counts[c.id] ?? 0),
      external: Boolean(c.externalHref),
    })),
  ];

  return (
    <nav aria-label="Portfolio categories" className="shell">
      <ul className="no-scrollbar -mx-1 flex gap-x-6 overflow-x-auto border-b border-line pb-px font-sans text-sm sm:gap-x-9">
        {items.map((item) => {
          const active = item.slug === activeSlug;
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative -mb-px inline-flex items-baseline gap-1.5 border-b px-1 py-4 transition-colors",
                  active ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {item.name}
                {item.count !== undefined ? (
                  <span className="text-xs text-muted-foreground tabular-nums">
                    <span className="sr-only">(</span>
                    {item.count}
                    <span className="sr-only"> projects)</span>
                  </span>
                ) : null}
                {item.external ? (
                  <>
                    <ArrowUpRight aria-hidden="true" className="size-3.5 self-center" />
                    <span className="sr-only">(on the Saki Weddings site)</span>
                  </>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
