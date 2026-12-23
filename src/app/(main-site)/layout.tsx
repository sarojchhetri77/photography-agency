import type { Metadata, Viewport } from "next";
import "../globals.css";
import { ScrollProgress } from "@/components/animations/scroll-progress";
import { SmoothScroll } from "@/components/animations/smooth-scroll";
import { SiteFooter } from "@/components/main-site/site-footer";
import { SiteHeader } from "@/components/main-site/site-header";
import { JsClassScript } from "@/components/shared/js-class-script";
import { SkipLink } from "@/components/shared/skip-link";
import { Toaster } from "@/components/shared/toaster";
import { siteConfig } from "@/config/site";
import { settingsService } from "@/features/settings/settings.service";
import { bodoni, hanken } from "@/lib/fonts";
import { metadataBase } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  metadataBase,
  title: {
    default: `${siteConfig.agency.name}, photography studio`,
    template: `%s | ${siteConfig.agency.name}`,
  },
  description: siteConfig.agency.description,
  applicationName: siteConfig.agency.name,
  openGraph: {
    siteName: siteConfig.agency.name,
    type: "website",
    locale: siteConfig.locale.replace("-", "_"),
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#171513",
  colorScheme: "dark",
};

export default async function MainSiteLayout({ children }: LayoutProps<"/">) {
  const settings = await settingsService.get();
  return (
    <html
      lang="en"
      data-site="main"
      className={cn("dark", bodoni.variable, hanken.variable)}
      suppressHydrationWarning
    >
      <head>
        <JsClassScript />
      </head>
      <body>
        <SkipLink />
        <ScrollProgress />
        <SmoothScroll>
          <SiteHeader email={settings.contactEmail} />
          <main id="main" tabIndex={-1} className="relative z-10 bg-background outline-none reveal:shadow-[0_48px_80px_-24px_rgb(0_0_0/0.45)]">{children}</main>
          <SiteFooter />
        </SmoothScroll>
        <Toaster theme="dark" />
      </body>
    </html>
  );
}
