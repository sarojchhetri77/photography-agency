import type { Metadata, Viewport } from "next";
import "../globals.css";
import { AdminDataProvider } from "@/components/admin/admin-data-provider";
import { AdminShell } from "@/components/admin/admin-shell";
import { SkipLink } from "@/components/shared/skip-link";
import { Toaster } from "@/components/shared/toaster";
import { siteConfig } from "@/config/site";
import { enquiryService } from "@/features/enquiries/enquiry.service";
import { packageService } from "@/features/packages/package.service";
import { portfolioService } from "@/features/portfolio/portfolio.service";
import { serviceService } from "@/features/services/service.service";
import { settingsService } from "@/features/settings/settings.service";
import { testimonialService } from "@/features/testimonials/testimonial.service";
import { weddingService } from "@/features/weddings/wedding.service";
import { bodoni, hanken } from "@/lib/fonts";
import { metadataBase } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  metadataBase,
  title: { default: siteConfig.admin.name, template: `%s | ${siteConfig.admin.name}` },
  description: "Studio admin for Saki Creatives and Saki Weddings.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#f6f4f0",
  colorScheme: "light",
};

/**
 * Root layout for the admin. It reads every collection once, drafts and hidden
 * items included, and hands them to the demo store.
 * BACKEND: check the session here and in every mutation before real data goes in.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [projects, categories, weddings, services, packages, addOns, enquiries, testimonials, settings] = await Promise.all([
    portfolioService.getAll({}),
    portfolioService.getCategories(),
    weddingService.getAll({ includeDrafts: true }),
    serviceService.getAll({ includeInactive: true }),
    packageService.getAll({ includeInactive: true }),
    packageService.getAddOns(),
    enquiryService.getAll(),
    testimonialService.getAll({ includeUnpublished: true }),
    settingsService.get(),
  ]);

  return (
    <html lang="en" data-site="admin" className={cn(bodoni.variable, hanken.variable)}>
      <body>
        <SkipLink />
        <AdminDataProvider initial={{ projects, categories, weddings, services, packages, addOns, enquiries, testimonials, settings }}>
          <AdminShell>{children}</AdminShell>
        </AdminDataProvider>
        <Toaster theme="light" position="bottom-center" />
      </body>
    </html>
  );
}
