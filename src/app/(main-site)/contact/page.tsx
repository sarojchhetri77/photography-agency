import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ContactForm } from "@/components/main-site/contact-form";
import { PageIntro } from "@/components/shared/page-intro";
import { settingsService } from "@/features/settings/settings.service";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Tell us about your editorial, portrait, brand, event or interior project and we'll come back with availability and an outline.",
  path: "/contact",
});

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const settings = await settingsService.get();

  return (
    <>
      <PageIntro
        title="Start a project"
        lead={
          <p>
            Tell us what you&rsquo;re making. A few lines is enough: we reply {settings.responseTime} with availability and a
            first outline.
          </p>
        }
      />
      <div className="shell grid gap-16 pb-32 lg:grid-cols-12">
        <aside className="space-y-10 font-sans text-sm lg:col-span-4" aria-label="Studio contact details">
          <div>
            <h2 className="mb-2 text-muted-foreground">Write to us</h2>
            <a href={`mailto:${settings.contactEmail}`} className="link-underline text-lg">
              {settings.contactEmail}
            </a>
          </div>
          <div>
            <h2 className="mb-2 text-muted-foreground">Call the studio</h2>
            <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="link-underline text-lg tabular-nums">
              {settings.phone}
            </a>
          </div>
          <div>
            <h2 className="mb-2 text-muted-foreground">Visit</h2>
            <address className="text-lg not-italic leading-relaxed">
              {settings.studioAddress}
              <br />
              {settings.city}
            </address>
            <p className="mt-2 text-muted-foreground">By appointment.</p>
          </div>
          <div className="border-t border-line pt-8">
            <h2 className="mb-2 text-muted-foreground">Planning a wedding?</h2>
            <p className="max-w-xs text-muted-foreground">
              Wedding enquiries have their own form, with the details we need for your day.
            </p>
            <Link href="/weddings/enquire" className="link-underline mt-3 inline-block text-brand">
              Wedding enquiry
            </Link>
          </div>
        </aside>
        <div className="lg:col-span-7 lg:col-start-6">
          <Suspense fallback={<ContactForm />}>
            <FormForService searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </>
  );
}

/** "Enquire about …" links on /services arrive as `/contact?service=Portraiture`; the form opens with it chosen. */
async function FormForService({ searchParams }: Pick<PageProps<"/contact">, "searchParams">) {
  const { service } = await searchParams;
  return <ContactForm initialService={typeof service === "string" ? service : undefined} />;
}
