import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/portfolio";

/** Category filter rendered as real links (deep-linkable, works without JS). */
export function CategoryNav({ categories, activeSlug }: { categories: Category[]; activeSlug?: string }) {
  const items = [{ slug: undefined, name: "All work", href: "/portfolio" }, ...categories.map((c) => ({
    slug: c.slug,
    name: c.name,
    href: c.externalHref ?? `/portfolio/${c.slug}`,
  }))];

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
                  "-mb-px inline-block border-b px-1 py-4 transition-colors",
                  active ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {item.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
