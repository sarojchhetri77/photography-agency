import type { Metadata } from "next";
import { WeddingEnquiryForm } from "@/components/wedding-site/wedding-enquiry-form";
import { WeddingPageIntro } from "@/components/wedding-site/wedding-intro";
import { settingsService } from "@/features/settings/settings.service";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Enquire",
  description: "Check our availability for your wedding date and tell us about your plans.",
  path: "/weddings/enquire",
  site: "wedding",
});

export default async function WeddingEnquirePage() {
  const settings = await settingsService.get();

  return (
    <>
      <WeddingPageIntro
        title="Tell us about your wedding"
        lead={
          <p>
            Share a few details and we&rsquo;ll reply {settings.responseTime} with our availability and a tailored quote.
          </p>
        }
      />
      <div className="shell pb-32">
        <WeddingEnquiryForm />
        <p className="mx-auto mt-16 max-w-md text-center font-sans text-sm text-muted-foreground">
          Prefer email? Write to{" "}
          <a href={`mailto:${settings.contactEmail}`} className="link-underline text-foreground">
            {settings.contactEmail}
          </a>
          .
        </p>
      </div>
    </>
  );
}
