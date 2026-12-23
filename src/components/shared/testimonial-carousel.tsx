"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Testimonial } from "@/types/engagement";

interface TestimonialCarouselProps {
  testimonials: Testimonial[];
  className?: string;
  quoteClassName?: string;
}

/** One quote at a time, changed only by the visitor (no autoplay). */
export function TestimonialCarousel({ testimonials, className, quoteClassName }: TestimonialCarouselProps) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const total = testimonials.length;
  const current = testimonials[index];
  if (!current) return null;

  const go = (delta: number) => setIndex((i) => (i + delta + total) % total);

  return (
    <div className={cn("grid gap-10", className)}>
      <div className="relative min-h-[16rem] sm:min-h-[13rem]" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.figure
            key={current.id}
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -12 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <blockquote className={cn("font-display text-display-sm text-balance", quoteClassName)}>
              <p>&ldquo;{current.quote}&rdquo;</p>
            </blockquote>
            <figcaption className="mt-6 font-sans text-sm">
              <span className="text-foreground">{current.author}</span>
              <span className="text-muted-foreground">, {current.context}</span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>

      {total > 1 ? (
        <div className="flex items-center gap-2 font-sans">
          <button
            type="button"
            onClick={() => go(-1)}
            className="inline-flex size-11 items-center justify-center border border-line transition-colors hover:border-foreground"
            aria-label="Previous testimonial"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            className="inline-flex size-11 items-center justify-center border border-line transition-colors hover:border-foreground"
            aria-label="Next testimonial"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
          <p className="ml-3 text-sm tabular-nums text-muted-foreground">
            {index + 1} of {total}
          </p>
        </div>
      ) : null}
    </div>
  );
}
