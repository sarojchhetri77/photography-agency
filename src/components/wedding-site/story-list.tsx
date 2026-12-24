"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Photo } from "@/components/shared/photo";
import { coupleNames, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/media";
import type { Wedding } from "@/types/wedding";
import { content, grid, margin, type } from "./page-parts";

function region(location: string): string {
  const parts = location.split(",").map((p) => p.trim());
  return parts[parts.length - 1] ?? location;
}

/** Three photographs from across the day, in order: the morning, the ceremony, the night (galleries run 0–2, 3–6, 7–8, 9–11). */
function dayInThree(wedding: Wedding): MediaAsset[] {
  return [1, 4, 10].map((i) => wedding.gallery[i] ?? wedding.coverImage);
}

/**
 * Every wedding story, newest first, with a filter by country. Each story is a
 * row on the site grid: its month in the margin, the couple's names, where, and
 * three photographs that run through their day. Filtering is client-side; the
 * list is small.
 */
export function StoryList({ weddings }: { weddings: Wedding[] }) {
  const reduce = useReducedMotion();
  const regions = Array.from(new Set(weddings.map((w) => region(w.location))));
  const [filter, setFilter] = useState<string>("All");
  const visible = filter === "All" ? weddings : weddings.filter((w) => region(w.location) === filter);
  const count = (option: string) => (option === "All" ? weddings.length : weddings.filter((w) => region(w.location) === option).length);

  return (
    <div className="pb-24 lg:pb-32">
      <div className={grid}>
        <div
          role="group"
          aria-label="Filter stories by country"
          className={cn(content, "flex flex-wrap gap-x-7 gap-y-3 font-sans text-sm lg:col-start-3")}
        >
          {["All", ...regions].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFilter(option)}
              aria-pressed={filter === option}
              className="link-underline min-h-11 text-muted-foreground transition-colors aria-pressed:text-foreground aria-pressed:[background-size:100%_1px]"
            >
              {option === "All" ? "Everywhere" : option}
              <span className="ml-1.5 tabular-nums opacity-60">{count(option)}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "story" : "stories"}
      </p>

      <ul className="mt-10 lg:mt-14">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((wedding) => (
            <motion.li
              key={wedding.id}
              layout={!reduce}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.4 }}
            >
              <article className={cn(grid, "gap-y-5")}>
                <p className={cn(margin, "hidden pt-12 font-sans text-sm text-muted-foreground tabular-nums lg:block")}>
                  <time dateTime={wedding.date}>{formatDate(wedding.date, "month")}</time>
                </p>
                <Link
                  href={`/weddings/stories/${wedding.slug}`}
                  className={cn(content, "group/story block border-t border-line pt-8 pb-14 outline-none lg:pt-10 lg:pb-20")}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
                    <h2
                      className={cn(
                        type.title,
                        "text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.05] group-focus-visible/story:underline group-focus-visible/story:underline-offset-8",
                      )}
                    >
                      {coupleNames(wedding)}
                    </h2>
                    <p className="font-serif text-base text-muted-foreground">
                      {wedding.venue}, {wedding.location}
                      <span className="lg:hidden">, {formatDate(wedding.date, "month")}</span>
                    </p>
                  </div>

                  <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-5">
                    {dayInThree(wedding).map((image) => (
                      <div key={image.id} className="relative aspect-[4/5] overflow-hidden">
                        <Photo
                          image={image}
                          sizes="(min-width: 1024px) 26vw, 31vw"
                          layout="fill"
                          label="none"
                          className="transition-transform duration-[1.4s] ease-cinema group-hover/story:scale-[1.03]"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="mt-7 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
                    <p className={cn(type.body, "max-w-[52ch]")}>{wedding.summary}</p>
                    <span className="link-underline font-sans text-sm group-hover/story:[background-size:100%_1px]">Read their story</span>
                  </div>
                </Link>
              </article>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
