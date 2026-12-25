"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useState } from "react";
import { mainCta, mainNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({ email }: { email: string }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setSolid(y > 24);
    setHidden(y > 480 && y > previous + 2);
    if (y < previous - 2) setHidden(false);
  });

  return (
    <motion.header
      className={cn(
        "fixed inset-x-0 top-0 z-50 font-sans transition-[background-color,border-color] duration-500",
        solid ? "border-b border-line/70 bg-background/85 backdrop-blur-md" : "border-b border-transparent",
      )}
      animate={{ y: hidden && !menuOpen ? "-100%" : "0%" }}
      transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {!solid ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -bottom-10 bg-gradient-to-b from-black/45 to-transparent" />
      ) : null}
      <div className="shell relative flex h-16 items-center justify-between sm:h-20">
        <Link href="/" className="font-display text-xl tracking-tight sm:text-[1.4rem]" aria-label={`${siteConfig.agency.name}, home`}>
          Saki <span className="italic">Creatives</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-9 lg:flex">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(pathname, item.href) ? "page" : undefined}
              className="link-underline py-2 text-sm text-foreground/80 transition-colors hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:[background-size:100%_1px]"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={mainCta.href}
            className="border border-foreground/40 px-5 py-2.5 text-sm transition-colors duration-300 hover:border-brand hover:bg-brand hover:text-brand-foreground"
          >
            {mainCta.label}
          </Link>
        </nav>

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
                    className="fixed inset-0 z-[70] flex flex-col bg-background font-sans text-foreground"
                    initial={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
                    animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
                    exit={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
                    transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
                    data-lenis-prevent
                  >
                    <DialogPrimitive.Title className="sr-only">Menu</DialogPrimitive.Title>
                    <div className="shell flex h-16 items-center justify-between sm:h-20">
                      <Link href="/" onClick={() => setMenuOpen(false)} className="font-display text-xl tracking-tight">
                        Saki <span className="italic">Creatives</span>
                      </Link>
                      <DialogPrimitive.Close className="-mr-2.5 inline-flex size-11 items-center justify-center" aria-label="Close menu">
                        <span aria-hidden="true" className="relative block h-2.5 w-6">
                          {[-1, 1].map((side) => (
                            <motion.span
                              key={side}
                              className="absolute inset-x-0 top-[calc(50%-0.75px)] h-[1.5px] bg-current"
                              initial={reduce ? false : { y: side * 4.25, rotate: 0 }}
                              animate={{ y: 0, rotate: side * 45 }}
                              transition={{ delay: reduce ? 0 : 0.35, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                            />
                          ))}
                        </span>
                      </DialogPrimitive.Close>
                    </div>
                    <nav aria-label="Main" className="shell flex flex-1 flex-col justify-center gap-1">
                      {[{ label: "Home", href: "/" }, ...mainNav, mainCta].map((item, i) => (
                        <motion.div
                          key={item.href}
                          initial={reduce ? false : { opacity: 0, y: 24 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: reduce ? 0 : 0.25 + i * 0.05, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <Link
                            href={item.href}
                            onClick={() => setMenuOpen(false)}
                            aria-current={isActive(pathname, item.href) ? "page" : undefined}
                            className="block py-1.5 font-display text-[clamp(2.25rem,9vw,3.5rem)] leading-tight text-foreground/55 transition-colors hover:text-foreground aria-[current=page]:text-foreground"
                          >
                            {item.label}
                          </Link>
                        </motion.div>
                      ))}
                    </nav>
                    <div className="shell pb-[max(2rem,env(safe-area-inset-bottom))] text-sm text-muted-foreground">
                      <a href={`mailto:${email}`} className="link-underline">
                        {email}
                      </a>
                    </div>
                  </motion.div>
                </DialogPrimitive.Content>
              </DialogPrimitive.Portal>
            ) : null}
          </AnimatePresence>
        </DialogPrimitive.Root>
      </div>
    </motion.header>
  );
}
