"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/media";
import { Photo } from "./photo";

interface LightboxContextValue {
  open: (index: number) => void;
  images: MediaAsset[];
}

const LightboxContext = createContext<LightboxContextValue | null>(null);

/** Wrap any gallery; children use <LightboxTrigger index={i}> to open the viewer. */
export function LightboxGroup({ images, children, label }: { images: MediaAsset[]; children: React.ReactNode; label: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const open = useCallback((i: number) => setIndex(i), []);
  const value = useMemo(() => ({ open, images }), [open, images]);

  return (
    <LightboxContext.Provider value={value}>
      {children}
      <Lightbox images={images} index={index} onIndexChange={setIndex} label={label} />
    </LightboxContext.Provider>
  );
}

export function LightboxTrigger({
  index,
  children,
  className,
}: {
  index: number;
  children: React.ReactNode;
  className?: string;
}) {
  const ctx = useContext(LightboxContext);
  if (!ctx) throw new Error("LightboxTrigger must be used inside LightboxGroup");
  const image = ctx.images[index];
  return (
    <button
      type="button"
      onClick={() => ctx.open(index)}
      aria-label={`View larger: ${image?.alt ?? `image ${index + 1}`}`}
      className={cn("group/lb block w-full cursor-zoom-in text-left", className)}
    >
      {children}
    </button>
  );
}

interface LightboxProps {
  images: MediaAsset[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
  label: string;
}

const SWIPE_THRESHOLD = 70;

export function Lightbox({ images, index, onIndexChange, label }: LightboxProps) {
  const reduce = useReducedMotion();
  const [direction, setDirection] = useState(0);
  const isOpen = index !== null;
  const current = index !== null ? images[index] : undefined;

  const go = useCallback(
    (delta: number) => {
      if (index === null || images.length === 0) return;
      setDirection(delta);
      onIndexChange((index + delta + images.length) % images.length);
    },
    [index, images.length, onIndexChange],
  );

  const ratio = current ? current.width / current.height : 1;

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={(open) => !open && onIndexChange(null)}>
      <AnimatePresence>
        {isOpen && current ? (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-[60] bg-[#0d0c0b]/96"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content
              forceMount
              aria-describedby={undefined}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") go(1);
                if (event.key === "ArrowLeft") go(-1);
              }}
              className="fixed inset-0 z-[61] flex flex-col font-sans text-[#eee6d8] outline-none"
              data-lenis-prevent
            >
              <DialogPrimitive.Title className="sr-only">{label}</DialogPrimitive.Title>
              <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
                <p className="text-sm tabular-nums text-[#a39a8c]" aria-live="polite">
                  {index + 1} of {images.length}
                </p>
                <DialogPrimitive.Close
                  className="-mr-2 inline-flex size-11 items-center justify-center text-[#eee6d8] transition-colors hover:text-[#cdb78e]"
                  aria-label="Close viewer"
                >
                  <X className="size-5" strokeWidth={1.5} aria-hidden="true" />
                </DialogPrimitive.Close>
              </div>

              <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
                <AnimatePresence initial={false} custom={direction} mode="popLayout">
                  <motion.figure
                    key={current.id}
                    custom={direction}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, x: direction * 60 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, x: direction * -60 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    drag={images.length > 1 ? "x" : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.25}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -SWIPE_THRESHOLD) go(1);
                      else if (info.offset.x > SWIPE_THRESHOLD) go(-1);
                    }}
                    className="flex max-h-full flex-col items-center gap-3 touch-pan-y"
                  >
                    <div
                      className="relative"
                      style={{
                        aspectRatio: `${current.width} / ${current.height}`,
                        width: `min(94vw, calc((100svh - 11rem) * ${ratio.toFixed(4)}))`,
                      }}
                    >
                      <Photo image={current} sizes="94vw" layout="fill" label="full" />
                    </div>
                    <figcaption className="max-w-[60ch] px-4 text-center text-sm text-[#a39a8c]">{current.alt}</figcaption>
                  </motion.figure>
                </AnimatePresence>

                {images.length > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      aria-label="Previous image"
                      className="absolute top-1/2 left-1 hidden size-12 -translate-y-1/2 items-center justify-center text-[#eee6d8] transition-colors hover:text-[#cdb78e] sm:inline-flex sm:left-3"
                    >
                      <ChevronLeft className="size-7" strokeWidth={1.25} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      aria-label="Next image"
                      className="absolute top-1/2 right-1 hidden size-12 -translate-y-1/2 items-center justify-center text-[#eee6d8] transition-colors hover:text-[#cdb78e] sm:inline-flex sm:right-3"
                    >
                      <ChevronRight className="size-7" strokeWidth={1.25} aria-hidden="true" />
                    </button>
                  </>
                ) : null}
              </div>

              {images.length > 1 ? (
                <div className="flex items-center justify-center gap-6 py-4 sm:hidden">
                  <button type="button" onClick={() => go(-1)} className="min-h-11 px-4 text-sm" aria-label="Previous image">
                    Previous
                  </button>
                  <button type="button" onClick={() => go(1)} className="min-h-11 px-4 text-sm" aria-label="Next image">
                    Next
                  </button>
                </div>
              ) : (
                <div className="h-6" />
              )}
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}
