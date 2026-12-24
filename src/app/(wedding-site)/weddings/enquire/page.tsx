import type { Metadata } from "next";
import { PageHead, content, grid } from "@/components/wedding-site/page-parts";
import { WeddingEnquiryForm } from "@/components/wedding-site/wedding-enquiry-form";
import { settingsService } from "@/features/settings/settings.service";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Check your date",
  description: "Check our availability for your wedding date and tell us about your plans.",
  path: "/weddings/enquire",
  site: "wedding",
});

export default async function WeddingEnquirePage() {
  const settings = await settingsService.get();

  return (
    <>
      <PageHead
        note={settings.acceptingBookings ? `Booking ${settings.bookingYear}` : "Waiting list open"}
        title="Check your date."
        lead={
          <p>
            Tell us a little about your wedding and we&rsquo;ll reply {settings.responseTime} with our availability and a quote shaped
            around your day.
          </p>
        }
      />
      <div className={cn(grid, "pb-28 lg:pb-36")}>
        <div className={cn(content, "lg:col-start-3")}>
          <WeddingEnquiryForm />
          <p className="mt-16 font-sans text-sm text-muted-foreground">
            Prefer email? Write to{" "}
            <a href={`mailto:${settings.contactEmail}`} className="link-underline text-foreground">
              {settings.contactEmail}
            </a>
            .
          </p>
        </div>
      </div>
    </>
  );
}
