import Link from "next/link";
import { SplitReveal } from "@/components/animations/split-reveal";

export function ContactCta({ email, responseTime }: { email: string; responseTime: string }) {
  return (
    <section className="section-y border-t border-line" aria-labelledby="cta-title">
      <div className="shell">
        <SplitReveal>
          <h2 id="cta-title" className="max-w-[14ch] font-display text-display-xl">
            Tell us what you&rsquo;re making.
          </h2>
        </SplitReveal>
        <div className="mt-12 flex flex-col gap-8 font-sans sm:flex-row sm:items-center sm:gap-12">
          <Link
            href="/contact"
            className="inline-flex min-h-14 items-center justify-center bg-foreground px-9 text-sm text-background transition-colors duration-300 hover:bg-brand"
          >
            Start a project
          </Link>
          <p className="text-muted-foreground">
            Or write to{" "}
            <a href={`mailto:${email}`} className="link-underline text-foreground">
              {email}
            </a>
            . We reply {responseTime}.
          </p>
        </div>
      </div>
    </section>
  );
}
