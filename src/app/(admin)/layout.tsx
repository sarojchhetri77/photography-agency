import type { Metadata, Viewport } from "next";
import "../globals.css";
import { Toaster } from "@/components/shared/toaster";
import { siteConfig } from "@/config/site";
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

/** Root layout for the admin: its theme and fonts. The login check and the data are in admin/(studio)/layout.tsx. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-site="admin" className={cn(bodoni.variable, hanken.variable)}>
      <body>
        {children}
        <Toaster theme="light" position="bottom-center" />
      </body>
    </html>
  );
}
