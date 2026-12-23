import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Magnetic } from "@/components/animations/magnetic";
import { CopyrightYear } from "@/components/shared/copyright-year";
import { BackToTop } from "@/components/shared/motion-footer/back-to-top";
import { MotionFooter } from "@/components/shared/motion-footer/motion-footer";
import { mainNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { portfolioService } from "@/features/portfolio/portfolio.service";
import { settingsService } from "@/features/settings/settings.service";

export async function SiteFooter() {
  const [settings, categories] = await Promise.all([settingsService.get(), portfolioService.getCategories()]);

  return (
    <MotionFooter
      hideCtaOn={["/contact"]}
      wordmark={settings.agencyName}
      wordmarkStyle="signature"
      cta={
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <h2 data-footer-rise="" className="max-w-[16ch] font-display text-display-md lg:col-span-8">
            Tell us what you&rsquo;re making.
          </h2>
          <div className="flex flex-col gap-5 lg:col-span-4 lg:items-end">
            <div data-footer-rise="">
              <Magnetic>
                <Link
                  href="/contact"
                  className="group inline-flex min-h-14 items-center gap-3 bg-foreground px-8 text-sm text-background transition-colors duration-300 hover:bg-brand"
                >
                  Start a project
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-500 ease-cinema group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
              </Magnetic>
            </div>
            <p data-footer-rise="" className="text-sm text-muted-foreground lg:text-right">
              Or write to{" "}
              <a href={`mailto:${settings.contactEmail}`} className="link-underline text-foreground">
                {settings.contactEmail}
              </a>
              <br />
              We reply {settings.responseTime}.
            </p>
          </div>
        </div>
      }
    >
      <div data-footer-rise="" className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-line pt-8 text-sm lg:grid-cols-12 lg:gap-x-10">
        <div className="col-span-2 lg:col-span-4">
          <h2 className="mb-4 text-xs tracking-[0.14em] text-muted-foreground uppercase">Visit</h2>
          <address className="not-italic leading-relaxed">
            {settings.studioAddress}
            <br />
            {settings.city}
            <br />
            <a className="link-underline" href={`tel:${settings.phone.replace(/\s/g, "")}`}>
              {settings.phone}
            </a>
          </address>
        </div>
        <nav aria-label="Footer" className="lg:col-span-3 lg:col-start-5">
          <h2 className="mb-4 text-xs tracking-[0.14em] text-muted-foreground uppercase">Explore</h2>
          <ul className="grid grid-cols-1 gap-y-2 sm:grid-cols-2 sm:gap-x-6">
            {[...mainNav, { label: "Contact", href: "/contact" }].map((item) => (
              <li key={item.href}>
                <Link className="link-underline" href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Disciplines" className="lg:col-span-3">
          <h2 className="mb-4 text-xs tracking-[0.14em] text-muted-foreground uppercase">Disciplines</h2>
          <ul className="grid grid-cols-1 gap-y-2 sm:grid-cols-2 sm:gap-x-6">
            {categories.map((category) => (
              <li key={category.id}>
                <Link className="link-underline" href={category.externalHref ?? `/portfolio/${category.slug}`}>
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="lg:col-span-2 lg:col-start-11">
          <h2 className="mb-4 text-xs tracking-[0.14em] text-muted-foreground uppercase">Follow</h2>
          <ul className="space-y-2">
            <li>
              <a className="link-underline" href={settings.instagramUrl} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
            <li>
              <Link className="link-underline" href="/weddings">
                {settings.weddingName}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div
        data-footer-rise=""
        className="mt-8 flex flex-col gap-3 border-t border-line pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-8"
      >
        <p>
          &copy;{" "}
          <Suspense fallback="2026">
            <CopyrightYear />
          </Suspense>{" "}
          {siteConfig.agency.name}. All rights reserved.
        </p>
        {siteConfig.demoMode ? (
          <p className="sm:text-center">Preview build: photographs are temporary Unsplash stock, not our work; stories, names and quotes are sample content.</p>
        ) : null}
        <BackToTop className="shrink-0 text-foreground hover:text-brand" />
      </div>
    </MotionFooter>
  );
}
