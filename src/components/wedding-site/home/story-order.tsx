"use client";

import Link from "next/link";
import { useState } from "react";
import { Photo } from "@/components/shared/photo";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/media";

export interface StoryRow {
  id: string;
  names: string;
  place: string;
  when: string;
  href: string;
  image: MediaAsset;
}

/**
 * Recent weddings set like an order of service: names, place, month. On larger
 * screens the photograph beside the list follows whichever row is hovered or
 * focused; on phones each row carries its own small photograph.
 */
export function StoryOrder({ rows }: { rows: StoryRow[] }) {
  const [active, setActive] = useState(0);

  return (
    <div className="grid gap-10 lg:grid-cols-10 lg:gap-10">
      <ol className="border-t border-line lg:col-span-6">
        {rows.map((row, index) => (
          <li key={row.id} className="border-b border-line">
            <Link
              href={row.href}
              onPointerEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              className="group grid grid-cols-[4.5rem_1fr] items-center gap-x-5 gap-y-1 py-5 outline-none sm:grid-cols-[1fr_auto] lg:py-7"
            >
              <span className="relative row-span-2 aspect-[4/5] overflow-hidden bg-surface sm:hidden">
                <Photo image={row.image} sizes="72px" layout="fill" label="none" stockMark={false} />
              </span>
              <span
                className={cn(
                  "font-sans text-[clamp(1.6rem,3vw,2.6rem)] leading-tight font-light tracking-[-0.03em] transition-colors duration-300",
                  "group-focus-visible:underline group-focus-visible:underline-offset-8",
                  active === index ? "lg:text-foreground" : "lg:text-muted-foreground",
                )}
              >
                {row.names}
              </span>
              <span className="font-serif text-base text-muted-foreground sm:col-start-1 sm:row-start-2">{row.place}</span>
              <span className="hidden font-sans text-sm text-muted-foreground tabular-nums sm:row-span-2 sm:block sm:self-center">
                {row.when}
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <div className="relative hidden lg:col-span-4 lg:block">
        <div className="sticky top-32 aspect-[4/5] overflow-hidden bg-surface">
          {rows.map((row, index) => (
            <div
              key={row.id}
              aria-hidden={index !== active}
              className={cn("absolute inset-0 transition-opacity duration-500 ease-cinema", index === active ? "opacity-100" : "opacity-0")}
            >
              <Photo image={row.image} sizes="30vw" layout="fill" label="minimal" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
