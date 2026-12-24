import { SplitReveal } from "@/components/animations/split-reveal";
import { cn } from "@/lib/utils";

/**
 * The wedding site's inner pages share the home page's grid: a two-column
 * margin on the left (where the home keeps its clock) and the content beside
 * it, starting where the header's links start. The margin carries one short,
 * useful fact about the page or a side head; headlines are light sans, text is
 * Newsreader roman, everything left-aligned.
 */
export const grid = "shell grid gap-x-10 lg:grid-cols-12";
export const margin = "lg:col-span-2";
export const content = "lg:col-span-10";

export const type = {
  title: "font-sans font-light tracking-[-0.035em] text-balance",
  body: "font-serif text-[1.1875rem] leading-[1.65] text-muted-foreground",
  link: "link-underline font-sans text-sm",
  button:
    "inline-flex min-h-12 items-center bg-foreground px-7 font-sans text-sm text-background transition-colors duration-300 hover:bg-[var(--umber)]",
  outline:
    "inline-flex min-h-12 items-center justify-center border border-current px-6 font-sans text-sm transition-[background-color] duration-300 hover:bg-[color-mix(in_srgb,currentColor_9%,transparent)]",
};

/** Opening of an inner page: a fact in the margin, the headline and lead beside it. */
export function PageHead({
  note,
  title,
  lead,
  children,
}: {
  note?: React.ReactNode;
  title: string;
  lead?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className={cn(grid, "gap-y-6 pt-32 pb-14 sm:pt-40 lg:pt-44 lg:pb-20")}>
      <div className={cn(margin, "font-sans text-sm text-muted-foreground lg:pt-5")}>{note}</div>
      <div className={content}>
        <SplitReveal>
          <h1 className={cn(type.title, "max-w-[18ch] text-[clamp(2.5rem,5.6vw,5.25rem)] leading-[1]")}>{title}</h1>
        </SplitReveal>
        {lead ? <div className={cn(type.body, "mt-8 max-w-[44ch]")}>{lead}</div> : null}
        {children}
      </div>
    </header>
  );
}

/** A part of an inner page with its heading set as a side head in the margin, held in view on large screens. */
export function Part({
  id,
  title,
  aside,
  children,
  className,
}: {
  id: string;
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section aria-labelledby={id} className={cn(grid, "gap-y-8 py-[clamp(2.75rem,5vw,4.5rem)]", className)}>
      <div className={margin}>
        <div className="lg:sticky lg:top-28">
          <h2 id={id} className="font-sans text-lg leading-snug tracking-[-0.01em]">
            {title}
          </h2>
          {aside ? <div className="mt-2 font-sans text-sm text-muted-foreground">{aside}</div> : null}
        </div>
      </div>
      <div className={content}>{children}</div>
    </section>
  );
}
