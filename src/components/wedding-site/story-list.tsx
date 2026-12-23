"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Photo } from "@/components/shared/photo";
import { coupleNames, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Wedding } from "@/types/wedding";

function region(location: string): string {
  const parts = location.split(",").map((p) => p.trim());
  return parts[parts.length - 1] ?? location;
}

/** All wedding stories with a region filter (client-side; the list is small). */
export function StoryList({ weddings }: { weddings: Wedding[] }) {
  const reduce = useReducedMotion();
  const regions = Array.from(new Set(weddings.map((w) => region(w.location))));
  const [filter, setFilter] = useState<string>("All");
  const visible = filter === "All" ? weddings : weddings.filter((w) => region(w.location) === filter);

  return (
    <div className="shell pb-28">
      <div role="group" aria-label="Filter stories by place" className="mb-16 flex flex-wrap justify-center gap-2 font-sans text-sm">
        {["All", ...regions].map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setFilter(option)}
            aria-pressed={filter === option}
            className={cn(
              "min-h-11 border px-5 transition-colors",
              filter === option ? "border-foreground bg-foreground text-background" : "border-line hover:border-foreground",
            )}
          >
            {option === "All" ? "All places" : option}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "story" : "stories"}
      </p>

      <motion.ul layout={!reduce} className="grid gap-x-10 gap-y-20 md:grid-cols-2 lg:gap-x-16 lg:gap-y-28">
        <AnimatePresence mode="popLayout">
          {visible.map((wedding, index) => (
            <motion.li
              key={wedding.id}
              layout={!reduce}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className={cn(index % 2 === 1 && "md:mt-32")}
            >
              <article>
                <Link href={`/weddings/stories/${wedding.slug}`} className="group/story block">
                  <div className="overflow-hidden">
                    <Photo
                      image={index % 2 === 0 ? (wedding.gallery.find((g) => g.height > g.width) ?? wedding.coverImage) : wedding.coverImage}
                      sizes="(min-width: 768px) 45vw, 100vw"
                      className="transition-transform duration-[1.4s] ease-cinema group-hover/story:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-6 font-sans text-sm text-muted-foreground">
                    {wedding.venue}, {wedding.location}
                  </p>
                  <h2 className="mt-2 font-display text-display-md italic transition-colors group-hover/story:text-[var(--umber)]">
                    {coupleNames(wedding)}
                  </h2>
                  <p className="mt-3 max-w-md text-muted-foreground">{wedding.summary}</p>
                  <p className="mt-4 font-sans text-xs text-muted-foreground">{formatDate(wedding.date)}</p>
                </Link>
              </article>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
