import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/** The admin isn't blocked here: it says `noindex` itself, and a crawler has to be let in to read that. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", siteConfig.url).href,
  };
}
