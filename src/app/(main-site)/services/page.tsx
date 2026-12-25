import type { Metadata } from "next";
import Link from "next/link";
import { ExpandPanel } from "@/components/animations/expand-panel";
import { ScrollFocus } from "@/components/animations/scroll-focus";
import { SplitReveal } from "@/components/animations/split-reveal";
import { ContactStrip } from "@/components/main-site/portfolio/contact-strip";
import { DevelopStrips } from "@/components/main-site/portfolio/develop-strips";
import { ServicesSet } from "@/components/main-site/services/services-set";
import { setupFor } from "@/components/main-site/services/setups";
import { Photo } from "@/components/shared/photo";
import { portfolioService } from "@/features/portfolio/portfolio.service";
import { rollOf } from "@/features/portfolio/roll";
import { serviceService } from "@/features/services/service.service";
import { settingsService } from "@/features/settings/settings.service";
import { formatPrice } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import type { Service } from "@/types/commerce";
import type { Category, PortfolioProject } from "@/types/portfolio";

export const metadata: Metadata = pageMetadata({
  title: "Services",
  description:
    "Editorial, portrait, brand, event and interior photography: how we light it, what each commission includes and where pricing starts.",
  path: "/services",
});

const PROCESS = [
  {
    title: "Conversation",
    text: "A call to understand what you’re making, who it’s for and what it has to do. We’ll tell you honestly if we’re the right fit.",
    result: "A clear yes or no",
  },
  {
    title: "Treatment",
    text: "References, casting, locations, light and a schedule, set out in words and pictures. You approve it before anything is booked.",
    result: "The plan and a fixed quote",
  },
  {
    title: "Production & shoot",
    text: "We handle crew, permits and logistics, then run the day calmly so the people in front of the camera can relax.",
    result: "A call sheet for the day",
  },
  {
    title: "Edit & delivery",
    text: "A considered edit, hand-graded and retouched, with files sized for print and web.",
    result: "A private gallery",
  },
];

export default async function ServicesPage() {
  const [services, settings, projects, categories] = await Promise.all([
    serviceService.getAll(),
    settingsService.get(),
    portfolioService.getAll(),
    portfolioService.getCategories(),
  ]);

  return (
    <>
      <ServicesSet
        services={services.map((s) => ({ slug: s.slug, name: s.name, price: formatPrice(s.startingPrice) }))}
        elsewhere={{ name: "Weddings", site: settings.weddingName, href: "/weddings/packages" }}
        intro={
          <>
            <SplitReveal>
              <h1 className="font-display text-[clamp(2.75rem,5.6vw,5.75rem)] leading-[0.95] tracking-[-0.02em] text-balance">
                Ways to work with us
              </h1>
            </SplitReveal>
            <p className="mt-6 max-w-[46ch] font-sans text-lg leading-relaxed text-pretty text-muted-foreground">
              The work we&rsquo;re asked for most, how we&rsquo;d light each one, and where the price starts. Every commission is quoted on
              its own, usually after a short conversation.
            </p>
          </>
        }
      >
        {services.map((service) => {
          const category = categories.find((c) => c.id === service.categoryId);
          return (
            <Chapter key={service.id} service={service} category={category} recent={projects.find((p) => p.categoryId === category?.id)} />
          );
        })}
      </ServicesSet>

      {/* Scene change: from the dark set to paper, for how a commission runs. */}
      <ExpandPanel
        aria-labelledby="process-title"
        className="mt-24 bg-[var(--ivory)] text-[var(--ink)] sm:mt-32 [--brand:#86683c] [--line:#cfc4b1]"
      >
        <ScrollFocus className="shell section-y">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-10">
            <h2 id="process-title" data-sf-lines="" className="font-display text-display-lg text-balance lg:col-span-7">
              How a commission runs
            </h2>
            <p data-sf-item="" className="max-w-[40ch] font-sans text-lg leading-relaxed text-pretty lg:col-span-4 lg:col-start-9">
              Four steps, the same for a single portrait or a week-long campaign. At the end of each one, you know exactly where you stand.
            </p>
          </div>
          <ol className="mt-16 sm:mt-24">
            {PROCESS.map((step) => (
              <li key={step.title} data-sf-row="" className="relative grid gap-x-10 gap-y-4 py-9 sm:py-12 lg:grid-cols-12">
                <span data-sf-rule="" aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-line" />
                <h3 data-sf-focus="" className="font-display text-display-sm lg:col-span-4">
                  {step.title}
                </h3>
                <p data-sf-focus="" className="max-w-[52ch] font-sans leading-relaxed text-pretty lg:col-span-4">
                  {step.text}
                </p>
                <p data-sf-focus="" className="font-sans lg:col-span-3 lg:col-start-10">
                  <span className="text-[#6b6157]">You get</span>
                  <br />
                  {step.result}
                </p>
              </li>
            ))}
          </ol>
        </ScrollFocus>
      </ExpandPanel>
    </>
  );
}

/** One service: a photograph, what it is, what's included, where the price starts, and the latest shoot of its kind. */
function Chapter({ service, category, recent }: { service: Service; category?: Category; recent?: PortfolioProject }) {
  const titleId = `${service.slug}-title`;
  const recentHref = recent && category ? `/portfolio/${category.slug}/${recent.slug}` : undefined;

  return (
    <section
      data-chapter=""
      id={service.slug}
      aria-labelledby={titleId}
      className="scroll-mt-[28svh] max-lg:[@media(max-height:500px)]:scroll-mt-0 pt-20 sm:pt-28 lg:scroll-mt-0 lg:pt-32"
    >
      <ScrollFocus>
        <h2 id={titleId} data-sf-lines="" className="font-display text-display-md text-balance">
          {service.name}
        </h2>
        <div data-sf-frame="" data-sf-end="top 62%" className="mt-7 sm:mt-9">
          <Photo image={service.image} sizes="(min-width: 1024px) 46vw, 92vw" />
        </div>
      </ScrollFocus>

      <p className="mt-8 max-w-[56ch] font-sans text-lg leading-relaxed text-pretty">{service.description}</p>
      {/* On screen this is the caption beside the plan, which assistive tech skips. */}
      <p className="sr-only">{setupFor(service.slug).note}</p>

      <div className="mt-10 grid gap-x-10 gap-y-8 font-sans sm:grid-cols-[1fr_auto]">
        <div>
          <h3 className="text-sm text-muted-foreground">Included</h3>
          <ul className="mt-3 space-y-1.5">
            {service.deliverables.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="sm:text-right">
          <p className="text-sm text-muted-foreground">From</p>
          <p className="mt-1.5 font-display text-4xl leading-none tabular-nums">{formatPrice(service.startingPrice)}</p>
          <Link
            href={`/contact?service=${encodeURIComponent(service.name)}`}
            className="mt-2 inline-flex min-h-11 items-center text-brand sm:mt-3 sm:text-sm"
          >
            <span className="link-underline">Enquire about {service.name.toLowerCase()}</span>
          </Link>
        </div>
      </div>

      {recent && recentHref ? (
        <div className="mt-8">
          <div className="flex items-center justify-between gap-6 font-sans text-sm">
            <Link href={recentHref} className="inline-flex min-h-11 items-center gap-1.5 text-muted-foreground">
              Latest shoot: <span className="link-underline text-foreground">{recent.title}</span>
            </Link>
            <Link href={`/portfolio/${category!.slug}`} className="inline-flex min-h-11 shrink-0 items-center text-muted-foreground">
              <span className="link-underline">All {category!.name.toLowerCase()}</span>
            </Link>
          </div>
          <DevelopStrips className="mt-2">
            <ContactStrip roll={rollOf(recent)} href={recentHref} sizes="(min-width: 1024px) 8vw, 16vw" />
          </DevelopStrips>
        </div>
      ) : null}
    </section>
  );
}
