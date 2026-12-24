import Link from "next/link";
import { Suspense } from "react";
import { CopyrightYear } from "@/components/shared/copyright-year";
import { BackToTop } from "@/components/shared/motion-footer/back-to-top";
import { MotionFooter } from "@/components/shared/motion-footer/motion-footer";
import { weddingCta, weddingNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { settingsService } from "@/features/settings/settings.service";

export async function WeddingFooter() {
  const settings = await settingsService.get();
  const availability = settings.acceptingBookings
    ? `We're now booking weddings for ${settings.bookingYear}. Dates go quickly in May to September.`
    : "We're fully booked for now, but tell us your date: we keep a short waiting list.";

  return (
    <MotionFooter
      className="bg-[var(--sand)]"
      hideCtaOn={["/weddings/enquire"]}
      wordmark={settings.weddingName}
      wordmarkStyle="signature"
      wordmarkClassName="font-sans font-light tracking-[-0.05em]"
      cta={
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-12">
          <p data-footer-rise="" className="font-sans text-sm text-muted-foreground lg:col-span-2 lg:pt-4">
            From {settings.city}
          </p>
          <div className="lg:col-span-10">
            <h2
              data-footer-rise=""
              className="max-w-[16ch] font-sans text-[clamp(2.25rem,4.6vw,4.25rem)] leading-[1] font-light tracking-[-0.035em] text-balance"
            >
              Tell us about your day.
            </h2>
            <p data-footer-rise="" className="mt-6 max-w-[44ch] font-serif text-[1.1875rem] leading-[1.6] text-muted-foreground">
              {availability}
            </p>
            <div data-footer-rise="" className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link
                href={weddingCta.href}
                className="inline-flex min-h-12 items-center bg-foreground px-7 font-sans text-sm text-background transition-colors duration-300 hover:bg-[var(--umber)]"
              >
                {weddingCta.label}
              </Link>
              <a href={`mailto:${settings.contactEmail}`} className="link-underline font-sans text-sm">
                {settings.contactEmail}
              </a>
            </div>
          </div>
        </div>
      }
    >
      <div data-footer-rise="" className="grid gap-x-10 gap-y-6 border-t border-line pt-10 font-sans text-sm lg:grid-cols-12">
        <nav aria-label="Weddings footer" className="lg:col-span-6 lg:col-start-3">
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {[{ label: "Home", href: "/weddings" }, ...weddingNav, weddingCta].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link-underline">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="link-underline">
                Instagram
              </a>
            </li>
          </ul>
        </nav>
        <p className="max-w-md text-muted-foreground lg:col-span-4">
          {settings.weddingName} is the wedding studio of{" "}
          <Link href="/" className="link-underline text-foreground">
            {settings.agencyName}
          </Link>
          , a photography studio for editorial, portrait, brand and interior work.
        </p>
      </div>

      <div
        data-footer-rise=""
        className="mt-10 flex flex-col items-center gap-3 border-t border-line pt-6 pb-8 text-xs text-muted-foreground sm:flex-row sm:justify-between sm:gap-8"
      >
        <p>
          &copy;{" "}
          <Suspense fallback="2026">
            <CopyrightYear />
          </Suspense>{" "}
          {settings.agencyName}
        </p>
        {siteConfig.demoMode ? (
          <p className="text-center">
            Preview build: photographs are temporary Unsplash stock, not our couples; stories, names and quotes are sample content.
          </p>
        ) : null}
        <BackToTop className="shrink-0 text-foreground hover:text-[var(--umber)]" />
      </div>
    </MotionFooter>
  );
}
