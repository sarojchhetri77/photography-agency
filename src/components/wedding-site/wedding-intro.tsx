import { SplitReveal } from "@/components/animations/split-reveal";

/** Centred opening block for wedding inner pages. */
export function WeddingPageIntro({ title, lead }: { title: string; lead?: React.ReactNode }) {
  return (
    <header className="shell pt-40 pb-16 text-center sm:pt-48 sm:pb-24">
      <SplitReveal>
        <h1 className="mx-auto max-w-[16ch] font-display text-display-lg italic font-light">{title}</h1>
      </SplitReveal>
      {lead ? <div className="mx-auto mt-8 max-w-xl text-body-lg text-muted-foreground">{lead}</div> : null}
    </header>
  );
}
