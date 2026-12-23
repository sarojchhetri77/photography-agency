import type { Metadata } from "next";
import Link from "next/link";
import { RevealImage } from "@/components/animations/reveal-image";
import { ContactCta } from "@/components/main-site/contact-cta";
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

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([serviceService.getAll(), settingsService.get()]);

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

      <div className="space-y-28 pb-28 sm:space-y-40">
        {services.map((service, index) => (
          <section key={service.id} id={service.slug} aria-labelledby={`${service.slug}-title`} className="shell grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className={cn("lg:col-span-5", index % 2 === 1 ? "lg:order-2 lg:col-start-8" : "lg:col-start-1")}>
              <RevealImage direction={index % 2 === 1 ? "left" : "right"}>
                <Photo image={service.image} sizes="(min-width: 1024px) 38vw, 100vw" />
              </RevealImage>
            </div>
            <div className={cn("lg:col-span-6", index % 2 === 1 ? "lg:order-1 lg:col-start-1" : "lg:col-start-7")}>
              <h2 id={`${service.slug}-title`} className="font-display text-display-md">
                {service.name}
              </h2>
              <p className="mt-6 max-w-xl font-sans text-lg leading-relaxed text-muted-foreground">{service.description}</p>
              <h3 className="mt-10 font-sans text-sm text-muted-foreground">What&rsquo;s included</h3>
              <ul className="mt-3 grid gap-x-8 font-sans sm:grid-cols-2">
                {service.deliverables.map((item) => (
                  <li key={item} className="border-b border-line py-3">
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-4 font-sans">
                <p className="text-muted-foreground">
                  From <span className="font-display text-3xl text-foreground tabular-nums">{formatPrice(service.startingPrice)}</span>
                </p>
                <Link href="/contact" className="link-underline text-sm text-brand">
                  Enquire about {service.name.toLowerCase()}
                </Link>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="section-y-sm border-t border-line" aria-labelledby="process-title">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <h2 id="process-title" className="font-display text-display-md lg:col-span-4">
            How a commission runs
          </h2>
          <ol className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:col-span-8">
            {PROCESS.map((step, index) => (
              <li key={step.title} className="border-t border-line pt-6">
                <p className="font-display text-4xl text-brand tabular-nums" aria-hidden="true">
                  {index + 1}
                </p>
                <h3 className="mt-4 font-display text-2xl">
                  <span className="sr-only">Step {index + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-3 font-sans leading-relaxed text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="shell section-y-sm border-t border-line" aria-labelledby="weddings-note">
        <div className="max-w-2xl">
          <h2 id="weddings-note" className="font-display text-display-sm">
            Looking for wedding photography?
          </h2>
          <p className="mt-4 font-sans text-lg text-muted-foreground">
            Wedding collections, films and pre-wedding sessions are on {settings.weddingName}.
          </p>
          <Link href="/weddings/packages" className="link-underline mt-6 inline-block font-sans text-sm text-brand">
            See wedding collections
          </Link>
        </div>
      </section>

      <ContactCta email={settings.contactEmail} responseTime={settings.responseTime} />
    </>
  );
}
