"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Marquee } from "@/components/animations/marquee";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface MotionFooterProps {
  /** Two ribbons of words that cross at the top of the footer. Omit for none. */
  bands?: [string[], string[]];
  /** Call to action (headline + buttons). Hidden on the routes in `hideCtaOn`. */
  cta: React.ReactNode;
  hideCtaOn?: string[];
  /** Links, contact details and the legal row. */
  children: React.ReactNode;
  /** The wordmark: a ghost rising out of the bottom edge behind the content, or
   *  "signature": set in full across the bottom of the footer, fitted to its width. */
  wordmark: string;
  wordmarkStyle?: "ghost" | "signature";
  wordmarkClassName?: string;
  className?: string;
}

/**
 * Cinematic footer shared by both public sites.
 *
 * - Curtain reveal: on large screens the footer is sticky at the bottom and
 *   painted beneath <main>, so the page lifts away to uncover it (`reveal:`
 *   variant in globals.css: lg+, at least 720px tall, motion allowed), and only
 *   while the content measurably fits in one screen (`data-fits`).
 * - A scrubbed timeline, driven by how much of the footer is uncovered: the
 *   content settles up from below, the ribbons tilt into place, items marked
 *   [data-footer-rise] rise in sequence and the wordmark's letters climb out of
 *   the bottom edge one by one.
 * - A soft spotlight follows the pointer across a faint grid (fine pointers).
 *
 * Without JS or with reduced motion it is a normal, fully visible footer.
 */
export function MotionFooter({
  bands,
  cta,
  hideCtaOn = [],
  children,
  wordmark,
  wordmarkStyle = "ghost",
  wordmarkClassName,
  className,
}: MotionFooterProps) {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const showCta = !hideCtaOn.includes(pathname);

  // The curtain reveal only works if the whole footer fits on one screen
  // (a taller sticky footer would hide its own top). Measure and opt in.
  useEffect(() => {
    const footer = ref.current;
    const inner = footer?.querySelector<HTMLElement>("[data-footer-inner]");
    if (!footer || !inner) return;
    const check = () => {
      footer.dataset.fits = String(inner.scrollHeight <= window.innerHeight);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(inner);
    window.addEventListener("resize", check);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", check);
    };
  }, [showCta]);

  // Signature wordmark: size the type so the word spans the content width exactly.
  useEffect(() => {
    if (wordmarkStyle !== "signature") return;
    const text = ref.current?.querySelector<HTMLElement>("[data-wordmark-fit]");
    const box = text?.parentElement;
    if (!text || !box) return;
    const fit = () => {
      text.style.fontSize = "100px";
      const width = text.scrollWidth;
      if (width) text.style.fontSize = `${((100 * box.clientWidth) / width).toFixed(2)}px`;
    };
    fit();
    void document.fonts?.ready.then(fit);
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    return () => observer.disconnect();
  }, [wordmarkStyle, wordmark]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.ok, () => {
        const footer = ref.current;
        const main = document.getElementById("main");
        if (!footer || !main) return;
        const q = gsap.utils.selector(footer);

        const tl = gsap.timeline({ defaults: { ease: "none" }, paused: true });

        tl.fromTo(q("[data-footer-inner]"), { yPercent: -14 }, { yPercent: 0 }, 0);
        if (bands) {
          tl.fromTo(q("[data-band='a']"), { rotate: 0, yPercent: 40 }, { rotate: -3, yPercent: 0 }, 0).fromTo(
            q("[data-band='b']"),
            { rotate: 0, yPercent: -40 },
            { rotate: 2.2, yPercent: 0 },
            0,
          );
        }
        tl.fromTo(
          q("[data-footer-rise]"),
          { y: 56, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.05, duration: 0.45, ease: "power2.out" },
          0.12,
        ).fromTo(q("[data-wordmark-char]"), { yPercent: 105 }, { yPercent: 0, stagger: 0.035, duration: 0.5, ease: "power3.out" }, 0.3);

        // Progress 0 → 1 while the footer is uncovered: from the moment the end
        // of <main> reaches the bottom of the viewport until the page bottom.
        // Read live rather than from a ScrollTrigger: the footer outlives each
        // page, and stored positions go stale when the next one is shorter or
        // longer, which left the footer (or its first letter) hidden.
        let target = -1;
        const sync = () => {
          const uncovered = window.innerHeight - main.getBoundingClientRect().bottom;
          const next = gsap.utils.clamp(0, 1, (uncovered + 1) / footer.offsetHeight);
          if (next === target) return;
          target = next;
          gsap.to(tl, { progress: next, duration: 0.7, ease: "power3", overwrite: true });
        };
        sync();
        window.addEventListener("scroll", sync, { passive: true });
        window.addEventListener("resize", sync);
        const observer = new ResizeObserver(sync);
        observer.observe(main);
        observer.observe(footer);
        return () => {
          window.removeEventListener("scroll", sync);
          window.removeEventListener("resize", sync);
          observer.disconnect();
          gsap.killTweensOf(tl);
        };
      });

      // Pointer spotlight: mouse/trackpad only.
      mm.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
        const footer = ref.current;
        const light = footer?.querySelector<HTMLElement>("[data-spotlight]");
        if (!footer || !light) return;
        const xTo = gsap.quickTo(light, "--x", { duration: 0.8, ease: "power3.out" });
        const yTo = gsap.quickTo(light, "--y", { duration: 0.8, ease: "power3.out" });
        const move = (event: PointerEvent) => {
          const rect = footer.getBoundingClientRect();
          xTo(event.clientX - rect.left);
          yTo(event.clientY - rect.top);
        };
        const enter = () => gsap.to(light, { opacity: 1, duration: 0.6 });
        const leave = () => gsap.to(light, { opacity: 0, duration: 0.8 });
        footer.addEventListener("pointermove", move);
        footer.addEventListener("pointerenter", enter);
        footer.addEventListener("pointerleave", leave);
        return () => {
          footer.removeEventListener("pointermove", move);
          footer.removeEventListener("pointerenter", enter);
          footer.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: ref, dependencies: [showCta], revertOnUpdate: true },
  );

  return (
    <footer
      ref={ref}
      className={cn(
        "relative isolate flex flex-col overflow-hidden font-sans",
        "reveal:data-[fits=true]:sticky reveal:data-[fits=true]:bottom-0 reveal:data-[fits=true]:z-0 reveal:data-[fits=true]:h-[100svh]",
        className,
      )}
    >
      {/* Faint grid, fading out toward the edges. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--line)_1px,transparent_1px),linear-gradient(to_bottom,var(--line)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_45%,black,transparent)] bg-[size:88px_88px] opacity-50"
      />
      {/* Pointer spotlight (position driven by --x / --y). */}
      <div
        aria-hidden="true"
        data-spotlight=""
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 [--x:0] [--y:0] [background:radial-gradient(520px_circle_at_calc(var(--x)*1px)_calc(var(--y)*1px),color-mix(in_oklab,var(--brand)_16%,transparent),transparent_65%)]"
      />

      <div data-footer-inner="" className="flex flex-1 flex-col">
        {/* Two crossing ribbons. */}
        {bands ? (
          <div aria-hidden="true" className="relative pt-14 pb-6 sm:pt-20 reveal:pt-28">
            <div data-band="a" className="relative z-[1] -mx-[6vw] -rotate-3">
              <Marquee
                items={bands[0]}
                variant="band"
                loop={42}
                className="bg-foreground py-3.5 text-[0.7rem] text-background sm:text-xs"
              />
            </div>
            <div data-band="b" className="relative -mx-[6vw] -mt-2 rotate-[2.2deg]">
              <Marquee
                items={bands[1]}
                variant="band"
                reverse
                loop={52}
                className="border-y border-line bg-background/70 py-3.5 text-[0.7rem] text-muted-foreground backdrop-blur-sm sm:text-xs"
              />
            </div>
          </div>
        ) : (
          <div aria-hidden="true" className="pt-24" />
        )}

        <div className="shell flex flex-1 flex-col">
          {showCta ? (
            <div className="py-12 sm:py-16 reveal:flex reveal:flex-1 reveal:flex-col reveal:justify-center reveal:py-6">{cta}</div>
          ) : (
            <div className="flex-1 py-8" />
          )}
          {children}
          {wordmarkStyle === "signature" ? (
            // Set in full across the content width (fitted by the effect above); each letter climbs out of its own mask.
            <div aria-hidden="true" className="pointer-events-none overflow-hidden pt-4 pb-[1.5vw]">
              <p
                data-wordmark-fit=""
                className={cn("inline-flex font-display text-[12vw] leading-[0.9] tracking-[-0.02em] whitespace-nowrap", wordmarkClassName)}
              >
                {Array.from(wordmark).map((char, index) => (
                  <span key={index} className="-mb-[0.06em] inline-block overflow-hidden pb-[0.06em]">
                    <span data-wordmark-char="" className="inline-block">
                      {char === " " ? "\u00a0" : char}
                    </span>
                  </span>
                ))}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      {/* Ghost wordmark rising out of the bottom edge, behind the content. */}
      {wordmarkStyle === "ghost" ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 translate-y-[22%] overflow-hidden">
          <p
            className={cn(
              "flex justify-center font-display text-[clamp(4.5rem,17vw,19rem)] leading-[0.95] whitespace-nowrap",
              wordmarkClassName,
            )}
          >
            {Array.from(wordmark).map((char, index) => (
              <span key={index} className="inline-block overflow-hidden">
                <span
                  data-wordmark-char=""
                  className="inline-block bg-gradient-to-b from-foreground/[0.16] to-foreground/0 bg-clip-text text-transparent"
                >
                  {char === " " ? "\u00a0" : char}
                </span>
              </span>
            ))}
          </p>
        </div>
      ) : null}
    </footer>
  );
}
