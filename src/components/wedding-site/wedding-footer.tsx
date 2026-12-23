import Link from "next/link";
import { Suspense } from "react";
import { weddingNavLeft, weddingNavRight } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { settingsService } from "@/features/settings/settings.service";
import { CopyrightYear } from "@/components/shared/copyright-year";

export async function WeddingFooter() {
  const settings = await settingsService.get();

  return (
    <footer className="border-t border-line bg-[var(--sand)]/50">
      <div className="shell py-20 text-center sm:py-28">
        <p className="font-display text-display-md italic">With love, from {settings.city}</p>
        <nav aria-label="Weddings footer" className="mt-10">
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3 font-sans text-sm">
            {[{ label: "Home", href: "/weddings" }, ...weddingNavLeft, ...weddingNavRight].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link-underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="mt-10 font-sans text-sm text-muted-foreground">
          <a href={`mailto:${settings.contactEmail}`} className="link-underline text-foreground">
            {settings.contactEmail}
          </a>
          <span aria-hidden="true" className="mx-3">
            /
          </span>
          <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="link-underline text-foreground">
            Instagram
          </a>
        </p>

        <div className="mx-auto mt-16 max-w-md border-t border-line pt-10 font-sans">
          <p className="text-sm text-muted-foreground">
            {settings.weddingName} is the wedding studio of {settings.agencyName}, a photography studio for editorial,
            portrait, brand and interior work.
          </p>
          <Link href="/" className="link-underline mt-4 inline-block text-sm text-[var(--umber)]">
            Visit {settings.agencyName}
          </Link>
        </div>

        <div className="mt-16 flex flex-col items-center gap-2 font-sans text-xs text-muted-foreground">
          <p>
            &copy;{" "}
            <Suspense fallback="2026">
              <CopyrightYear />
            </Suspense>{" "}
            {settings.agencyName}
          </p>
          {siteConfig.demoMode ? (
            <p>Preview build: photographs are temporary Unsplash stock, not our couples, and stories, names and quotes are sample content.</p>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
