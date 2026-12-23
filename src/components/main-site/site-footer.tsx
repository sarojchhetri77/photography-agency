import Link from "next/link";
import { Suspense } from "react";
import { mainNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { settingsService } from "@/features/settings/settings.service";
import { CopyrightYear } from "@/components/shared/copyright-year";

export async function SiteFooter() {
  const settings = await settingsService.get();

  return (
    <footer className="border-t border-line font-sans">
      <div className="shell pt-20 pb-10 sm:pt-28">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-display text-display-md">
              Saki <span className="italic">Creatives</span>
            </p>
            <p className="mt-5 max-w-sm text-muted-foreground">{settings.tagline}</p>
          </div>

          <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3 lg:col-span-7">
            <div>
              <h2 className="mb-4 text-muted-foreground">Studio</h2>
              <address className="not-italic leading-relaxed">
                {settings.studioAddress}
                <br />
                {settings.city}
              </address>
              <p className="mt-4">
                <a className="link-underline" href={`mailto:${settings.contactEmail}`}>
                  {settings.contactEmail}
                </a>
                <br />
                <a className="link-underline" href={`tel:${settings.phone.replace(/\s/g, "")}`}>
                  {settings.phone}
                </a>
              </p>
            </div>
            <nav aria-label="Footer">
              <h2 className="mb-4 text-muted-foreground">Explore</h2>
              <ul className="space-y-2.5">
                {mainNav.map((item) => (
                  <li key={item.href}>
                    <Link className="link-underline" href={item.href}>
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link className="link-underline" href="/contact">
                    Contact
                  </Link>
                </li>
              </ul>
            </nav>
            <div>
              <h2 className="mb-4 text-muted-foreground">Elsewhere</h2>
              <ul className="space-y-2.5">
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
        </div>

        <div className="mt-20 flex flex-col gap-3 border-t border-line pt-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <p>
            &copy;{" "}
            <Suspense fallback="2026">
              <CopyrightYear />
            </Suspense>{" "}
            {siteConfig.agency.name}. All rights reserved.
          </p>
          {siteConfig.demoMode ? (
            <p>Preview build: photographs are temporary Unsplash stock, not our work, and stories, names and quotes are sample content.</p>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
