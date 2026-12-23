import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Magnetic } from "@/components/animations/magnetic";
import { CopyrightYear } from "@/components/shared/copyright-year";
import { BackToTop } from "@/components/shared/motion-footer/back-to-top";
import { MotionFooter } from "@/components/shared/motion-footer/motion-footer";
import { weddingNavLeft, weddingNavRight } from "@/config/navigation";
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
      bands={[
        ["Ceremonies", "Portraits", "Films", "Elopements", "Celebrations"],
        [
          settings.acceptingBookings ? `Booking ${settings.bookingYear}` : "Waiting list open",
          "Europe and further afield",
          `Replies ${settings.responseTime}`,
          "Photography and film",
        ],
      ]}
      hideCtaOn={["/weddings/enquire"]}
      wordmark={settings.weddingName}
      wordmarkClassName="italic font-light"
      cta={
        <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
          <p data-footer-rise="" className="text-sm text-[var(--umber)]">
            With love, from {settings.city}
          </p>
          <h2 data-footer-rise="" className="mt-5 font-display text-display-lg font-light italic">
            Tell us about your day
          </h2>
          <p data-footer-rise="" className="mt-5 max-w-md text-muted-foreground">
            {availability}
          </p>
          <div data-footer-rise="" className="mt-8 flex flex-wrap justify-center gap-3">
            <Magnetic>
              <Link
                href="/weddings/enquire"
                className="group inline-flex min-h-14 items-center gap-3 bg-foreground px-9 text-sm text-background transition-colors duration-300 hover:bg-[var(--umber)]"
              >
                Begin your enquiry
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-500 ease-cinema group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </Magnetic>
            <Magnetic>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="inline-flex min-h-14 items-center border border-foreground/25 bg-background/50 px-7 text-sm backdrop-blur-sm transition-colors duration-300 hover:border-foreground"
              >
                {settings.contactEmail}
              </a>
            </Magnetic>
          </div>
        </div>
      }
    >
      <div data-footer-rise="" className="flex flex-col items-center gap-6 border-t border-line pt-10 text-center text-sm">
        <nav aria-label="Weddings footer">
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3">
            {[{ label: "Home", href: "/weddings" }, ...weddingNavLeft, ...weddingNavRight].map((item) => (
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
        <p className="max-w-md text-muted-foreground">
          {settings.weddingName} is the wedding studio of{" "}
          <Link href="/" className="link-underline text-[var(--umber)]">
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
          <p className="text-center">Preview build: photographs are temporary Unsplash stock, not our couples; stories, names and quotes are sample content.</p>
        ) : null}
        <BackToTop className="shrink-0 text-foreground hover:text-[var(--umber)]" />
      </div>
    </MotionFooter>
  );
}
