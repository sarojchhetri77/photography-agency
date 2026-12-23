import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { bodoni, hanken } from "@/lib/fonts";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you were looking for doesn't exist.",
  robots: { index: false },
};

/** Served for any URL that matches no route in the three sites. */
export default function GlobalNotFound() {
  return (
    <html lang="en" data-site="main" className={cn("dark", bodoni.variable, hanken.variable)}>
      <body>
        <main className="shell flex min-h-[100svh] flex-col justify-center py-24 font-sans">
          <p className="text-sm text-muted-foreground">Error 404</p>
          <h1 className="mt-4 max-w-[16ch] font-display text-display-lg">This frame didn&rsquo;t make the edit.</h1>
          <p className="mt-6 max-w-md text-muted-foreground">
            The page you were looking for has moved or never existed. Check the address, or carry on from one of these.
          </p>
          <nav aria-label="Recovery" className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <Link href="/" className="link-underline text-brand">Atelier Vesper home</Link>
            <Link href="/portfolio" className="link-underline">Portfolio</Link>
            <Link href="/weddings" className="link-underline">Vesper Weddings</Link>
            <Link href="/contact" className="link-underline">Contact</Link>
          </nav>
        </main>
      </body>
    </html>
  );
}
