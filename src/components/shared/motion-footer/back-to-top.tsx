"use client";

import { ArrowUp } from "lucide-react";
import { getLenis } from "@/components/animations/smooth-scroll";
import { cn } from "@/lib/utils";

/** Smooth return to the top (through Lenis when it's running), then focus moves to the skip-link target. */
export function BackToTop({ className }: { className?: string }) {
  function onClick() {
    const focusMain = () => document.getElementById("main")?.focus({ preventScroll: true });
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.8, onComplete: focusMain });
    } else {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      focusMain();
    }
  }

  return (
    <button type="button" onClick={onClick} className={cn("group inline-flex items-center gap-2", className)}>
      Back to top
      <ArrowUp aria-hidden="true" className="size-3.5 transition-transform duration-500 ease-cinema group-hover:-translate-y-1" />
    </button>
  );
}
