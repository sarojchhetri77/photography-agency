import { SplitReveal } from "@/components/animations/split-reveal";
import { cn } from "@/lib/utils";

interface PageIntroProps {
  title: string;
  lead?: React.ReactNode;
  /** Small context line above the title, e.g. breadcrumb link. Not an all-caps eyebrow. */
  context?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  titleClassName?: string;
}

/** Opening block for inner pages: generous top space under the fixed header. */
export function PageIntro({ title, lead, context, children, className, titleClassName }: PageIntroProps) {
  return (
    <header className={cn("shell pt-36 pb-14 sm:pt-44 sm:pb-20", className)}>
      {context ? <div className="mb-6 font-sans text-sm text-muted-foreground">{context}</div> : null}
      <SplitReveal>
        <h1 className={cn("max-w-[18ch] font-display text-display-lg", titleClassName)}>{title}</h1>
      </SplitReveal>
      {lead ? <div className="mt-8 max-w-2xl text-body-lg text-muted-foreground">{lead}</div> : null}
      {children}
    </header>
  );
}
