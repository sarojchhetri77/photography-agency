import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

interface PageMetaInput {
  title: string;
  description: string;
  /** Path beginning with "/", used for the canonical URL and og:url. */
  path: string;
  site?: "main" | "wedding";
  noIndex?: boolean;
}

/** Per-page metadata with canonical URL and Open Graph/Twitter fields. */
export function pageMetadata({ title, description, path, site = "main", noIndex }: PageMetaInput): Metadata {
  const siteName = site === "wedding" ? siteConfig.wedding.name : siteConfig.agency.name;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | ${siteName}`,
      description,
      url: path,
      siteName,
      locale: siteConfig.locale.replace("-", "_"),
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${siteName}`,
      description,
    },
    robots: noIndex ? { index: false, follow: false } : undefined,
  };
}

export const metadataBase = new URL(siteConfig.url);
