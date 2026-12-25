"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { SetPlan } from "./set-plan";
import { setupFor } from "./setups";

interface ServicesSetProps {
  services: Array<{ slug: string; name: string; price: string }>;
  /** Photography that has its own site (weddings), listed last. */
  elsewhere: { name: string; site: string; href: string };
  /** The page's title and lead. */
  intro: React.ReactNode;
  /** One chapter per service, in the same order, each marked `data-chapter`. */
  children: React.ReactNode;
}

/**
 * The services page's stage. One lighting plan stays in view (beside the text
 * from lg, above it on smaller screens) and is re-rigged for whichever service
 * is being read: the chapter crossing the reading line, or the name being
 * pointed at in the index. Works the same with reduced motion; the plan then
 * changes at once.
 */
export function ServicesSet({ services, elsewhere, intro, children }: ServicesSetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [reading, setReading] = useState(0);
  const [pointed, setPointed] = useState<number | null>(null);
  const index = pointed ?? reading;
  const service = services[index]!;

  useGSAP(
    () => {
      const chapters = gsap.utils.toArray<HTMLElement>("[data-chapter]", ref.current);
      const mm = gsap.matchMedia();
      mm.add({ wide: "(min-width: 1024px)", narrow: "(max-width: 1023px)" }, (ctx) => {
        const line = ctx.conditions?.wide ? "55%" : "70%";
        chapters.forEach((chapter, i) =>
          ScrollTrigger.create({
            trigger: chapter,
            start: `top ${line}`,
            end: `bottom ${line}`,
            onToggle: (self) => self.isActive && setReading(i),
            // Back at the index, or jumped past the end: the nearest service stays on the plan.
            onLeaveBack: i === 0 ? () => setReading(0) : undefined,
            onLeave: i === chapters.length - 1 ? () => setReading(i) : undefined,
          }),
        );
      });
    },
    { scope: ref },
  );

  const rowClass =
    "group/row flex items-baseline justify-between gap-6 border-t border-line py-3.5 transition-colors duration-300 sm:py-4 [@media(max-height:760px)]:lg:py-3";

  return (
    <div ref={ref} className="shell lg:grid lg:grid-cols-12 lg:gap-x-10">
      <header className="pt-32 pb-8 sm:pt-40 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:pt-[clamp(7rem,17svh,10.5rem)] lg:pb-10">
        {intro}
      </header>

      <aside
        aria-hidden="true"
        className={cn(
          "sticky top-16 z-10 -mx-[clamp(1.25rem,4vw,4rem)] flex items-end gap-4 bg-background px-[clamp(1.25rem,4vw,4rem)] pb-2 sm:top-20 sm:gap-8",
          // Smaller screens: the text fades out as it passes under the plan.
          "after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-6 after:bg-linear-to-b after:from-background after:to-transparent lg:after:hidden",
          // A phone on its side has no height to spare: the plan scrolls away with the page.
          "max-lg:[@media(max-height:500px)]:static",
          "lg:top-20 lg:col-span-6 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:h-[calc(100svh-5rem)] lg:flex-col lg:items-stretch lg:gap-0 lg:self-start lg:px-0 lg:pb-9",
        )}
      >
        <SetPlan
          slug={service.slug}
          className="block h-[28svh] w-auto shrink-0 max-lg:[@media(max-height:500px)]:h-[56svh] lg:h-auto lg:min-h-0 lg:w-full lg:flex-1 lg:shrink"
        />
        <p className="min-w-0 max-w-[30ch] pb-0.5 font-sans text-[0.8125rem] leading-snug text-pretty text-muted-foreground sm:text-base sm:leading-relaxed lg:mt-6 lg:min-h-[2lh] lg:max-w-[46ch] lg:pb-0">
          {setupFor(service.slug).note}
        </p>
      </aside>

      <div className="lg:col-span-6 lg:col-start-7 lg:row-start-2">
        <nav aria-label="Services" className="pt-6 lg:pt-0" onPointerLeave={() => setPointed(null)}>
          <ul className="border-b border-line font-sans">
            {services.map((item, i) => (
              <li key={item.slug}>
                <a
                  href={`#${item.slug}`}
                  className={cn(rowClass, i === index ? "text-foreground" : "text-muted-foreground")}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(i)}
                  onFocus={() => setPointed(i)}
                  onBlur={() => setPointed(null)}
                  onClick={() => setPointed(null)}
                >
                  <span className="font-display text-2xl leading-tight sm:text-[1.75rem]">{item.name}</span>
                  <span className="shrink-0 text-sm tabular-nums">From {item.price}</span>
                </a>
              </li>
            ))}
            <li>
              <Link href={elsewhere.href} className={cn(rowClass, "text-muted-foreground hover:text-foreground")}>
                <span className="font-display text-2xl leading-tight sm:text-[1.75rem]">{elsewhere.name}</span>
                <span className="flex shrink-0 items-center gap-1.5 text-sm">
                  {elsewhere.site}
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </span>
              </Link>
            </li>
          </ul>
        </nav>
        {children}
      </div>
    </div>
  );
}
