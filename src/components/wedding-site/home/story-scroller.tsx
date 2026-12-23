"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Photo } from "@/components/shared/photo";
import { coupleNames, formatDate } from "@/lib/format";
import { MOTION, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { Wedding } from "@/types/wedding";

/**
 * Scroll-told featured stories. On large screens the photograph column stays
 * pinned (CSS sticky) and cross-fades as each couple's chapter scrolls past
 * the middle of the viewport. Smaller screens show each image inline.
 */
export function StoryScroller({ weddings }: { weddings: Wedding[] }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const chapters = gsap.utils.toArray<HTMLElement>("[data-chapter]");
        const triggers = chapters.map((chapter, index) =>
          ScrollTrigger.create({
            trigger: chapter,
            start: "top 55%",
            end: "bottom 55%",
            onToggle: (self) => {
              if (self.isActive) setActive(index);
            },
          }),
        );
        return () => triggers.forEach((t) => t.kill());
      });
      mm.add(MOTION.desktop, () => {
        gsap.utils.toArray<HTMLElement>("[data-chapter-copy]").forEach((copy) => {
          gsap.from(copy, {
            autoAlpha: 0,
            y: 40,
            duration: 1.1,
            scrollTrigger: { trigger: copy, start: "top 80%", once: true },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="section-y" aria-labelledby="stories-title">
      <div className="shell">
        <div className="mx-auto mb-16 max-w-2xl text-center sm:mb-24">
          <h2 id="stories-title" className="font-display text-display-lg italic font-light">
            Recent love stories
          </h2>
          <p className="mt-6 font-sans text-muted-foreground">A few of the weddings we&rsquo;ve been lucky enough to photograph.</p>
        </div>

        <div className="lg:grid lg:grid-cols-12 lg:gap-14">
          <div className="hidden lg:col-span-6 lg:block">
            <div className="sticky top-28 aspect-[4/5] max-h-[calc(100svh-9rem)] w-full overflow-hidden">
              {weddings.map((wedding, index) => (
                <div
                  key={wedding.id}
                  aria-hidden={index !== active}
                  className={cn(
                    "absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-cinema",
                    index === active ? "scale-100 opacity-100" : "scale-[1.04] opacity-0",
                  )}
                >
                  <Photo
                    image={wedding.gallery.find((g) => g.height > g.width) ?? wedding.coverImage}
                    sizes="45vw"
                    layout="fill"
                    label={index === active ? "full" : "none"}
                  />
                </div>
              ))}
            </div>
          </div>

          <ol className="space-y-20 lg:col-span-5 lg:col-start-8 lg:space-y-0">
            {weddings.map((wedding) => (
              <li key={wedding.id} data-chapter className="lg:flex lg:min-h-[85svh] lg:items-center">
                <article data-chapter-copy className="w-full">
                  <Link href={`/weddings/stories/${wedding.slug}`} className="block lg:hidden" tabIndex={-1} aria-hidden="true">
                    <Photo image={wedding.gallery.find((g) => g.height > g.width) ?? wedding.coverImage} sizes="100vw" />
                  </Link>
                  <p className="mt-6 font-sans text-sm text-muted-foreground lg:mt-0">
                    {wedding.location}, {formatDate(wedding.date, "month")}
                  </p>
                  <h3 className="mt-4 font-display text-display-md italic">
                    <Link href={`/weddings/stories/${wedding.slug}`} className="transition-colors hover:text-[var(--umber)]">
                      {coupleNames(wedding)}
                    </Link>
                  </h3>
                  <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">{wedding.summary}</p>
                  <Link
                    href={`/weddings/stories/${wedding.slug}`}
                    className="link-underline mt-8 inline-block font-sans text-sm text-[var(--umber)]"
                  >
                    Read their story
                  </Link>
                </article>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-20 text-center">
          <Link
            href="/weddings/portfolio"
            className="inline-flex min-h-12 items-center border border-foreground px-8 font-sans text-sm transition-colors hover:bg-foreground hover:text-background"
          >
            See every story
          </Link>
        </div>
      </div>
    </section>
  );
}
