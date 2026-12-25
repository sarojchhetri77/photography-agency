import { Suspense } from "react";
import { AdminDataProvider } from "@/components/admin/admin-data-provider";
import { AdminShell } from "@/components/admin/admin-shell";
import { SkipLink } from "@/components/shared/skip-link";
import { requireAdmin } from "@/features/auth/session";
import { enquiryService } from "@/features/enquiries/enquiry.service";
import { packageService } from "@/features/packages/package.service";
import { portfolioService } from "@/features/portfolio/portfolio.service";
import { serviceService } from "@/features/services/service.service";
import { settingsService } from "@/features/settings/settings.service";
import { testimonialService } from "@/features/testimonials/testimonial.service";
import { weddingService } from "@/features/weddings/wedding.service";

/** Everything behind the login. The session can only be read per request, so it sits inside Suspense. */
export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Opening />}>
      <Studio>{children}</Studio>
    </Suspense>
  );
}

/**
 * Checks the session, then reads every collection once, drafts and hidden items included,
 * and hands them to the demo store.
 */
async function Studio({ children }: { children: React.ReactNode }) {
  await requireAdmin();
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
    <>
      <SkipLink />
      <AdminDataProvider initial={{ projects, categories, weddings, services, packages, addOns, enquiries, testimonials, settings }}>
        <AdminShell>{children}</AdminShell>
      </AdminDataProvider>
    </>
  );
}

/** The empty rail and page, for the moment before the studio arrives. */
function Opening() {
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[15.5rem_1fr]">
      <div className="hidden bg-sidebar lg:block" />
      <p role="status" className="sr-only">
        Opening the studio
      </p>
    </div>
  );
}
