import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownRight } from "lucide-react";
import { ExpandPanel } from "@/components/animations/expand-panel";
import { Marquee } from "@/components/animations/marquee";
import { Parallax } from "@/components/animations/parallax";
import { ScrubImage } from "@/components/animations/scrub-image";
import { SplitReveal } from "@/components/animations/split-reveal";
import { Stagger } from "@/components/animations/stagger";
import { ContactCta } from "@/components/main-site/contact-cta";
import { ProcessTimeline } from "@/components/main-site/services/process-timeline";
import { PageIntro } from "@/components/shared/page-intro";
import { Photo } from "@/components/shared/photo";
import { serviceService } from "@/features/services/service.service";
import { settingsService } from "@/features/settings/settings.service";
import { formatPrice } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Services",
  description: "Editorial, portrait, brand, event and interior photography: what each commission includes and where pricing starts.",
  path: "/services",
});

const PROCESS = [
  { title: "Conversation", text: "A call to understand what you're making, who it's for and what it has to do. We'll tell you honestly if we're the right fit." },
  { title: "Treatment", text: "A written and visual treatment: references, casting, locations, light and a schedule. You approve it before anything is booked." },
  { title: "Production & shoot", text: "We handle crew, permits and logistics, then run the day calmly so the people in front of the camera can relax." },
  { title: "Edit & delivery", text: "A considered edit, hand-graded and retouched, delivered as a private gallery with files sized for print and web." },
];

const pad = (n: number) => String(n).padStart(2, "0");

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([serviceService.getAll(), settingsService.get()]);
  const total = pad(services.length);

  return (
    <>
      <PageIntro
        title="Ways to work with us"
        lead={
          <p>
            Every commission is quoted individually. The starting prices below are a guide; most projects come together
            after a short conversation.
          </p>
        }
      />

      {/* Index: every service at a glance, each row jumps to its chapter. */}
      <nav aria-label="Services on this page" className="shell pb-20 sm:pb-28">
        <Stagger stagger={0.07}>
          <ol>
            {services.map((service, index) => (
              <li key={service.id} className="relative">
                <span data-line="" aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-line" />
                <a
                  href={`#${service.slug}`}
                  data-reveal=""
                  className="group relative flex items-baseline gap-5 overflow-hidden py-6 sm:gap-8 sm:py-7"
                >
                  {/* Hover: a champagne wash rises from the line. */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 origin-bottom scale-y-0 bg-brand/[0.07] transition-transform duration-500 ease-cinema group-hover:scale-y-100"
                  />
                  <span className="relative w-8 font-sans text-sm text-brand tabular-nums">{pad(index + 1)}</span>
                  <span className="relative font-display text-3xl transition-transform duration-500 ease-cinema group-hover:translate-x-3 sm:text-5xl">
                    {service.name}
                  </span>
                  <span className="relative ml-auto hidden font-sans text-sm text-muted-foreground sm:block">
                    From {formatPrice(service.startingPrice)}
                  </span>
                  <ArrowDownRight
                    aria-hidden="true"
                    className="relative size-5 shrink-0 self-center text-muted-foreground transition-[transform,color] duration-500 ease-cinema group-hover:-rotate-45 group-hover:text-brand"
                  />
                </a>
              </li>
            ))}
          </ol>
          <span data-line="" aria-hidden="true" className="block h-px bg-line" />
        </Stagger>
      </nav>

      <Marquee items={services.map((s) => s.name)} className="border-y border-line py-8 text-[clamp(3rem,9vw,8.5rem)] text-foreground/90" />

      <div className="space-y-32 py-28 sm:space-y-48 sm:py-40">
        {services.map((service, index) => {
          const flipped = index % 2 === 1;
          return (
            <section
              key={service.id}
              id={service.slug}
              aria-labelledby={`${service.slug}-title`}
              className="shell relative scroll-mt-28"
            >
              {/* Chapter rule: number, a line that draws in, the total. */}
              <Stagger className="mb-12 flex items-center gap-5 font-sans text-sm text-muted-foreground sm:mb-16">
                <span data-reveal="" className="text-brand tabular-nums">
                  {pad(index + 1)}
                </span>
                <span data-line="" aria-hidden="true" className="h-px flex-1 bg-line" />
                <span data-reveal="" className="tabular-nums">
                  / {total}
                </span>
              </Stagger>

              <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
                <div className={cn("lg:col-span-5", flipped ? "lg:order-2 lg:col-start-8" : "lg:col-start-1")}>
                  <ScrubImage>
                    <Photo image={service.image} sizes="(min-width: 1024px) 38vw, 100vw" />
                  </ScrubImage>
                </div>

                <div className={cn("relative lg:col-span-6", flipped ? "lg:order-1 lg:col-start-1" : "lg:col-start-7")}>
                  {/* Oversized outline numeral drifting behind the copy. */}
                  <Parallax speed={22} className="pointer-events-none absolute -top-24 right-0 hidden lg:block">
                    <span aria-hidden="true" className="text-outline font-display text-[13rem] leading-none opacity-40">
                      {pad(index + 1)}
                    </span>
                  </Parallax>

                  <SplitReveal className="relative">
                    <h2 id={`${service.slug}-title`} className="font-display text-display-md">
                      {service.name}
                    </h2>
                  </SplitReveal>

                  <Stagger delay={0.1} className="relative">
                    <p data-reveal="" className="mt-6 max-w-xl font-sans text-lg leading-relaxed text-muted-foreground">
                      {service.description}
                    </p>
                    <h3 data-reveal="" className="mt-10 font-sans text-sm text-muted-foreground">
                      What&rsquo;s included
                    </h3>
                    <ul className="mt-3 grid gap-x-8 font-sans sm:grid-cols-2">
                      {service.deliverables.map((item) => (
                        <li key={item} className="relative py-3">
                          <span data-reveal="" className="block">
                            {item}
                          </span>
                          <span data-line="" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-line" />
                        </li>
                      ))}
                    </ul>
                    <div data-reveal="" className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-4 font-sans">
                      <p className="text-muted-foreground">
                        From{" "}
                        <span className="font-display text-3xl text-foreground tabular-nums">{formatPrice(service.startingPrice)}</span>
                      </p>
                      <Link href="/contact" className="link-underline text-sm text-brand">
                        Enquire about {service.name.toLowerCase()}
                      </Link>
                    </div>
                  </Stagger>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Scene change: an ivory panel opens to full bleed for the process. */}
      <ExpandPanel
        aria-labelledby="process-title"
        className="bg-[var(--ivory)] text-[var(--ink)] [--brand:#86683c] [--line:#d6ccbb]"
      >
        <div className="shell section-y">
          <div className="grid gap-8 lg:grid-cols-12">
            <SplitReveal className="lg:col-span-7">
              <h2 id="process-title" className="font-display text-display-md">
                How a commission runs
              </h2>
            </SplitReveal>
            <Stagger className="lg:col-span-4 lg:col-start-9 lg:self-end">
              <p data-reveal="" className="font-sans text-lg leading-relaxed opacity-75">
                Four steps, the same for a single portrait or a week-long campaign. You always know what happens next.
              </p>
            </Stagger>
          </div>
          <div className="mt-20">
            <ProcessTimeline steps={PROCESS} />
          </div>
        </div>
      </ExpandPanel>

      <section className="shell section-y-sm" aria-labelledby="weddings-note">
        <Stagger className="max-w-2xl">
          <h2 id="weddings-note" data-reveal="" className="font-display text-display-sm">
            Looking for wedding photography?
          </h2>
          <p data-reveal="" className="mt-4 font-sans text-lg text-muted-foreground">
            Wedding collections, films and pre-wedding sessions are on {settings.weddingName}.
          </p>
          <Link href="/weddings/packages" data-reveal="" className="link-underline mt-6 inline-block font-sans text-sm text-brand">
            See wedding collections
          </Link>
        </Stagger>
      </section>

      <ContactCta email={settings.contactEmail} responseTime={settings.responseTime} />
    </>
  );
}
