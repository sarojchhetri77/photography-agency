"use client";

import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useRef, useState } from "react";
import { Photo } from "@/components/shared/photo";
import type { Category } from "@/types/portfolio";

interface CategoryIndexProps {
  categories: Array<Category & { projectCount: number }>;
}

/**
 * Typographic index of disciplines, numbered like frames on a contact sheet.
 * Hover or focus pulls focus: the other rows dim back and the active one stays
 * sharp. On fine pointers a preview photograph follows the cursor (and appears
 * on keyboard focus); on touch each row carries its own thumbnail.
 */
export function CategoryIndex({ categories }: CategoryIndexProps) {
  const reduce = useReducedMotion();
  const listRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 220, damping: 28, mass: 0.6 });
  const springY = useSpring(y, { stiffness: 220, damping: 28, mass: 0.6 });

  function onPointerMove(event: React.PointerEvent) {
    if (event.pointerType !== "mouse" || !listRef.current) return;
    const rect = listRef.current.getBoundingClientRect();
    x.set(event.clientX - rect.left);
    y.set(event.clientY - rect.top);
  }

  function focusRow(index: number, element: HTMLElement) {
    if (!listRef.current) return;
    const list = listRef.current.getBoundingClientRect();
    const row = element.getBoundingClientRect();
    x.set(list.width * 0.68);
    y.set(row.top - list.top + row.height / 2);
    setActive(index);
  }

  const activeCategory = active !== null ? categories[active] : undefined;

  return (
    <section className="section-y-sm border-t border-line" aria-labelledby="categories-title">
      <div className="shell">
        <div className="mb-10 flex items-end justify-between gap-6 font-sans sm:mb-14">
          <h2 id="categories-title" className="font-display text-display-md">
            What we photograph
          </h2>
          <Link href="/portfolio" className="link-underline hidden shrink-0 text-sm text-brand sm:inline">
            Full portfolio
          </Link>
        </div>

        <ul ref={listRef} className="group/list relative" onPointerMove={onPointerMove} onPointerLeave={() => setActive(null)}>
          {categories.map((category, index) => {
            const href = category.externalHref ?? `/portfolio/${category.slug}`;
            return (
              <li key={category.id} className="border-t border-line last:border-b">
                <Link
                  href={href}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setActive(index)}
                  onFocus={(e) => focusRow(index, e.currentTarget)}
                  onBlur={() => setActive(null)}
                  className="group/cat grid grid-cols-[4.5rem_1fr] items-center gap-x-5 py-5 sm:grid-cols-[1fr_auto] sm:py-7 lg:py-9"
                >
                  <Photo
                    image={category.coverImage}
                    sizes="72px"
                    label="none"
                    className="row-span-2 w-[4.5rem] sm:hidden"
                  />
                  <span className="flex items-start gap-3 transition-[opacity,transform] duration-500 ease-cinema group-focus-within/list:opacity-30 group-hover/list:opacity-30 group-hover/cat:translate-x-2 group-hover/cat:opacity-100! group-focus-visible/cat:translate-x-2 group-focus-visible/cat:opacity-100! sm:gap-5">
                    <span className="mt-[0.35em] font-sans text-xs text-muted-foreground tabular-nums sm:mt-[0.6em]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-[clamp(2rem,6vw,5.5rem)] leading-[0.95] tracking-[-0.02em]">
                      {category.name}
                    </span>
                  </span>
                  <span className="font-sans text-sm text-pretty text-muted-foreground sm:max-w-sm sm:text-right">
                    {category.summary}
                    <span className="mt-1 block text-xs">
                      {category.externalHref
                        ? "Opens Saki Weddings"
                        : `${category.projectCount} ${category.projectCount === 1 ? "project" : "projects"}`}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}

          <AnimatePresence>
            {activeCategory ? (
              <motion.div
                key="preview"
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 z-10 hidden w-[clamp(14rem,20vw,20rem)] [@media(pointer:fine)]:lg:block"
                style={{ x: springX, y: springY, translateX: "12%", translateY: "-50%" }}
                initial={{ opacity: 0, scale: reduce ? 1 : 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: reduce ? 1 : 0.9 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={activeCategory.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Photo image={activeCategory.coverImage} sizes="20vw" label="minimal" />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </ul>

        <Link href="/portfolio" className="link-underline mt-8 inline-block font-sans text-sm text-brand sm:hidden">
          Full portfolio
        </Link>
      </div>
    </section>
  );
}
