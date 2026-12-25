import type { Metadata, Viewport } from "next";
import "../globals.css";
import { ScrollProgress } from "@/components/animations/scroll-progress";
import { SmoothScroll } from "@/components/animations/smooth-scroll";
import { JsClassScript } from "@/components/shared/js-class-script";
import { SkipLink } from "@/components/shared/skip-link";
import { Toaster } from "@/components/shared/toaster";
import { WeddingFooter } from "@/components/wedding-site/wedding-footer";
import { WeddingHeader } from "@/components/wedding-site/wedding-header";
import { siteConfig } from "@/config/site";
import { settingsService } from "@/features/settings/settings.service";
import { weddingService } from "@/features/weddings/wedding.service";
import { hanken, newsreader } from "@/lib/fonts";
import { metadataBase } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  metadataBase,
  title: {
    default: `${siteConfig.wedding.name}, wedding photography & films`,
    template: `%s | ${siteConfig.wedding.name}`,
  },
  description: siteConfig.wedding.description,
  applicationName: siteConfig.wedding.name,
  openGraph: {
    siteName: siteConfig.wedding.name,
    type: "website",
    locale: siteConfig.locale.replace("-", "_"),
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#eeede8",
  colorScheme: "light",
};

/** Root layout for the independent wedding site (all routes under /weddings). */
export default async function WeddingSiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, weddings] = await Promise.all([settingsService.get(), weddingService.getAll()]);
  const booking = settings.acceptingBookings ? `Booking ${settings.bookingYear}` : "Waiting list open";

  return (
    <html lang="en" data-site="wedding" className={cn(newsreader.variable, hanken.variable)} suppressHydrationWarning>
      <head>
        <JsClassScript />
      </head>
      <body>
        <SkipLink />
        <ScrollProgress />
        <SmoothScroll>
          <WeddingHeader booking={booking} stories={weddings.map((wedding) => wedding.slug)} />
          <main
            id="main"
            tabIndex={-1}
            className="relative z-10 bg-background outline-none reveal:shadow-[0_48px_80px_-24px_rgb(0_0_0/0.45)]"
          >
            {children}
          </main>
          <WeddingFooter />
        </SmoothScroll>
        <Toaster theme="light" />
      </body>
    </html>
  );
}
