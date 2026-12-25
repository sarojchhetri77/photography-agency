"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useState } from "react";
import { weddingCta, weddingNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const STORY = "/weddings/stories/";

/** Pages that open with a full-bleed photograph under a transparent header. An address with no story behind it shows a plain "not found" page. */
function hasHero(pathname: string, stories: string[]) {
  return pathname.startsWith(STORY) && stories.includes(pathname.slice(STORY.length));
}

const ease = [0.22, 1, 0.36, 1] as const;

/** What each page is, for the phone menu, where there's room to say. */
const menuNotes: Record<string, string> = {
  "/weddings/portfolio": "Weddings we’ve photographed, told in order",
  "/weddings/packages": "Three starting points, and what’s in each",
  "/weddings/about": "Who we are and how we work",
};

function Wordmark() {
  return (
    <span className="font-sans text-[1.0625rem] leading-none font-medium tracking-[-0.015em] whitespace-nowrap">
      {siteConfig.wedding.name}
    </span>
  );
}

/**
 * The wedding site's bar, set on the same grid as the pages: the name sits over
 * the margin column (where the wedding home keeps its clock), the links start
 * where headlines start, and the booking status and "Check your date" close the
 * row. One type size for everything you click (14px), the name a step larger,
 * the status a step smaller. On the home page it takes on the light of the hour.
 */
export function WeddingHeader({ booking, stories }: { booking?: string; /** Slugs of the published stories. */ stories: string[] }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));

  const overHero = hasHero(pathname, stories) && !scrolled;
  const home = pathname === "/weddings";
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const link = "link-underline py-1 font-sans text-sm leading-none aria-[current=page]:[background-size:100%_1px]";
  const button =
    "inline-flex h-10 items-center border border-current px-5 font-sans text-sm leading-none whitespace-nowrap transition-[background-color] duration-300 hover:bg-[color-mix(in_srgb,currentColor_9%,transparent)]";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 duration-500",
        // On the home page colours follow the scroll frame by frame, so only the clear-to-solid change is eased.
        home ? "transition-[background-color]" : "transition-[background-color,color,border-color]",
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
      <div className="shell relative flex h-16 items-center justify-between gap-x-10 lg:grid lg:h-[4.5rem] lg:grid-cols-12">
        <Link href="/weddings" aria-label={`${siteConfig.wedding.name}, home`} className="lg:col-span-2">
          <Wordmark />
        </Link>

        <nav aria-label="Weddings" className="hidden items-center gap-9 lg:col-span-6 lg:flex">
          {weddingNav.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className={link}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center justify-end gap-6 lg:col-span-4 lg:flex">
          {booking ? <p className="font-sans text-[0.8125rem] leading-none opacity-70">{booking}</p> : null}
          <Link href={weddingCta.href} aria-current={isActive(weddingCta.href) ? "page" : undefined} className={button}>
            {weddingCta.label}
          </Link>
        </div>

        <DialogPrimitive.Root open={menuOpen} onOpenChange={setMenuOpen}>
          {/* Two hairlines; in the open menu they cross into the close mark at the same spot. */}
          <DialogPrimitive.Trigger className="-mr-2.5 inline-flex size-11 items-center justify-center lg:hidden" aria-label="Open menu">
            <span aria-hidden="true" className="relative block h-2.5 w-6">
              <span className="absolute inset-x-0 top-0 h-[1.5px] bg-current" />
              <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-current" />
            </span>
          </DialogPrimitive.Trigger>
          <AnimatePresence>
            {menuOpen ? (
              <DialogPrimitive.Portal forceMount>
                <DialogPrimitive.Content forceMount asChild aria-describedby={undefined}>
                  <motion.div
                    // The menu drops down like a blind and, on the home page, in the light of the hour.
                    className={cn(
                      "fixed inset-0 z-[70] flex flex-col",
                      home
                        ? "bg-[var(--day-now,var(--background))] text-[var(--day-now-ink,var(--foreground))]"
                        : "bg-background text-foreground",
                    )}
                    initial={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
                    animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
                    exit={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
                    transition={{ duration: reduce ? 0 : 0.6, ease }}
                    data-lenis-prevent
                  >
                    <DialogPrimitive.Title className="sr-only">Menu</DialogPrimitive.Title>
                    <div className="shell flex h-16 items-center justify-between">
                      <Link href="/weddings" onClick={() => setMenuOpen(false)} aria-label={`${siteConfig.wedding.name}, home`}>
                        <Wordmark />
                      </Link>
                      <DialogPrimitive.Close className="-mr-2.5 inline-flex size-11 items-center justify-center" aria-label="Close menu">
                        <span aria-hidden="true" className="relative block h-2.5 w-6">
                          {[-1, 1].map((side) => (
                            <motion.span
                              key={side}
                              className="absolute inset-x-0 top-[calc(50%-0.75px)] h-[1.5px] bg-current"
                              initial={reduce ? false : { y: side * 4.25, rotate: 0 }}
                              animate={{ y: 0, rotate: side * 45 }}
                              transition={{ delay: reduce ? 0 : 0.35, duration: 0.5, ease }}
                            />
                          ))}
                        </span>
                      </DialogPrimitive.Close>
                    </div>

                    <nav aria-label="Weddings" className="shell mt-6 flex-1 overflow-y-auto">
                      <ul className="border-t border-current/15">
                        {weddingNav.map((item, i) => (
                          <motion.li
                            key={item.href}
                            className="border-b border-current/15"
                            initial={reduce ? false : { opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: reduce ? 0 : 0.25 + i * 0.06, duration: 0.6, ease }}
                          >
                            <Link
                              href={item.href}
                              onClick={() => setMenuOpen(false)}
                              aria-current={isActive(item.href) ? "page" : undefined}
                              className="group block py-5"
                            >
                              <span className="block font-sans text-[2rem] leading-tight font-light tracking-[-0.03em] group-aria-[current=page]:underline group-aria-[current=page]:decoration-1 group-aria-[current=page]:underline-offset-[6px]">
                                {item.label}
                              </span>
                              {menuNotes[item.href] ? (
                                <span className="mt-1 block font-serif text-base opacity-70">{menuNotes[item.href]}</span>
                              ) : null}
                            </Link>
                          </motion.li>
                        ))}
                      </ul>
                    </nav>

                    <motion.div
                      className="shell pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
                      initial={reduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: reduce ? 0 : 0.45, duration: 0.5 }}
                    >
                      <Link href={weddingCta.href} onClick={() => setMenuOpen(false)} className={cn(button, "h-12 w-full justify-center")}>
                        {weddingCta.label}
                      </Link>
                      <div className="mt-5 flex items-center justify-between gap-4 font-sans text-[0.8125rem]">
                        {booking ? <p className="opacity-70">{booking}</p> : <span />}
                        <Link href="/" className="link-underline">
                          Saki Creatives, the studio
                        </Link>
                      </div>
                    </motion.div>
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
