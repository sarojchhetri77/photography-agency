import type { Metadata } from "next";
import Link from "next/link";
import { SplitReveal } from "@/components/animations/split-reveal";
import { EnquiryPrint } from "@/components/main-site/contact/enquiry-print";
import { lensFeature } from "@/data/mock/media";
import { serviceService } from "@/features/services/service.service";
import { settingsService } from "@/features/settings/settings.service";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Tell us about your editorial, portrait, brand, event or interior project and we'll come back with availability and an outline.",
  path: "/contact",
});

export default async function ContactPage() {
  const [settings, services] = await Promise.all([settingsService.get(), serviceService.getAll()]);

  return (
    <div className="shell grid gap-x-10 gap-y-12 pt-28 pb-28 sm:pt-36 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:pb-40">
      <header className="lg:col-span-4">
        <SplitReveal>
          <h1 className="font-display text-[clamp(3.25rem,7vw,7.25rem)] leading-[0.92] tracking-[-0.025em]">Start a project</h1>
        </SplitReveal>
        <p className="mt-6 max-w-[38ch] font-sans text-lg leading-relaxed text-pretty text-muted-foreground lg:mt-8">
          A few lines on the back of a print is enough. We reply {settings.responseTime} with our availability and a first outline.
        </p>
      </header>

      <div className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
        <EnquiryPrint
          cover={lensFeature}
          photographs={Object.fromEntries(services.map((service) => [service.name, service.image]))}
          responseTime={settings.responseTime}
          studio={{ name: settings.agencyName, address: settings.studioAddress, city: settings.city }}
        />
      </div>

      <aside className="grid gap-8 self-start font-sans sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1" aria-label="Other ways to reach us">
        <div>
          <h2 className="text-sm text-muted-foreground">Rather write or call?</h2>
          <p className="mt-1 text-lg">
            <a href={`mailto:${settings.contactEmail}`} className="inline-flex min-h-11 items-center">
              <span className="link-underline">{settings.contactEmail}</span>
            </a>
            <br />
            <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="inline-flex min-h-11 items-center tabular-nums">
              <span className="link-underline">{settings.phone}</span>
            </a>
          </p>
        </div>
        <div>
          <h2 className="text-sm text-muted-foreground">Planning a wedding?</h2>
          <p className="mt-1 text-lg">
            <Link href="/weddings/enquire" className="inline-flex min-h-11 items-center">
              <span className="link-underline">Check your date with {settings.weddingName}</span>
            </Link>
          </p>
        </div>
      </aside>
    </div>
  );
}
