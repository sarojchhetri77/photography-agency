"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useState } from "react";
import { weddingNavLeft, weddingNavRight } from "@/config/navigation";
import { cn } from "@/lib/utils";

/** Pages that open with a full-bleed photograph under a transparent header. */
function hasHero(pathname: string) {
  return pathname.startsWith("/weddings/stories/");
}

function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex flex-col items-center leading-none", className)}>
      <span className="font-display text-[1.65rem] italic tracking-tight sm:text-3xl">Saki</span>
      <span className="mt-1 font-sans text-[0.625rem] tracking-[0.32em] uppercase">Weddings</span>
    </span>
  );
}

export function WeddingHeader() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));

  const overHero = hasHero(pathname) && !scrolled;
  const home = pathname === "/weddings";
  const links = [...weddingNavLeft, ...weddingNavRight];
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const linkClass = "link-underline py-2 font-sans text-[0.8125rem] tracking-wide aria-[current=page]:[background-size:100%_1px]";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,color,border-color] duration-500",
        home
          ? // On the wedding home the bar takes on the light of the hour (home/the-day.tsx sets these), clear until you scroll.
            cn(
              "border-b text-[var(--day-now-ink,var(--foreground))]",
              scrolled
                ? "border-[color-mix(in_srgb,var(--day-now-ink,var(--foreground))_12%,transparent)] bg-[color-mix(in_srgb,var(--day-now,var(--background))_92%,transparent)] backdrop-blur-md"
                : "border-transparent",
            )
          : overHero
            ? "border-b border-transparent text-[#fbf7f0]"
            : "border-b border-line/80 bg-background/92 text-foreground backdrop-blur-md",
      )}
    >
      {overHero ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -bottom-12 bg-gradient-to-b from-black/35 to-transparent" />
      ) : null}
      <div className="shell relative grid h-20 grid-cols-[1fr_auto_1fr] items-center sm:h-24">
        <nav aria-label="Weddings, primary" className="hidden items-center gap-8 lg:flex">
          {weddingNavLeft.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className={linkClass}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="lg:hidden" />

        <Link href="/weddings" aria-label="Saki Weddings, home" className="justify-self-center">
          <Wordmark />
        </Link>

        <nav aria-label="Weddings, secondary" className="hidden items-center justify-end gap-8 lg:flex">
          {weddingNavRight.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className={linkClass}>
              {item.label}
            </Link>
          ))}
        </nav>

        <DialogPrimitive.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <DialogPrimitive.Trigger
            className="-mr-3 inline-flex min-h-11 items-center justify-self-end px-3 font-sans text-sm lg:hidden"
            aria-label="Open menu"
          >
            Menu
          </DialogPrimitive.Trigger>
          <AnimatePresence>
            {menuOpen ? (
              <DialogPrimitive.Portal forceMount>
                <DialogPrimitive.Content forceMount asChild aria-describedby={undefined}>
                  <motion.div
                    className="fixed inset-0 z-[70] flex flex-col bg-background text-foreground"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.45 }}
                    data-lenis-prevent
                  >
                    <DialogPrimitive.Title className="sr-only">Menu</DialogPrimitive.Title>
                    <div className="shell grid h-20 grid-cols-[1fr_auto_1fr] items-center sm:h-24">
                      <span />
                      <Link href="/weddings" onClick={() => setMenuOpen(false)} aria-label="Saki Weddings, home">
                        <Wordmark />
                      </Link>
                      <DialogPrimitive.Close className="-mr-3 inline-flex min-h-11 items-center justify-self-end px-3 font-sans text-sm">
                        Close
                      </DialogPrimitive.Close>
                    </div>
                    <nav aria-label="Weddings" className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
                      {[{ label: "Home", href: "/weddings" }, ...links].map((item, i) => (
                        <motion.div
                          key={item.href}
                          initial={reduce ? false : { opacity: 0, y: 18 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: reduce ? 0 : 0.1 + i * 0.06, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <Link
                            href={item.href}
                            onClick={() => setMenuOpen(false)}
                            aria-current={pathname === item.href ? "page" : undefined}
                            className="block py-1.5 font-display text-[clamp(2.25rem,9vw,3.25rem)] italic aria-[current=page]:text-[var(--umber)]"
                          >
                            {item.label}
                          </Link>
                        </motion.div>
                      ))}
                    </nav>
                    <p className="pb-[max(2rem,env(safe-area-inset-bottom))] text-center font-sans text-sm text-muted-foreground">
                      <Link href="/" className="link-underline">
                        Saki Creatives, the studio
                      </Link>
                    </p>
                  </motion.div>
                </DialogPrimitive.Content>
              </DialogPrimitive.Portal>
            ) : null}
          </AnimatePresence>
        </DialogPrimitive.Root>
      </div>
    </header>
  );
}
