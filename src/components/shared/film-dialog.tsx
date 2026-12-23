"use client";

import { Play, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { FilmAsset } from "@/types/media";
import { Photo } from "./photo";

interface FilmDialogProps {
  film: FilmAsset;
  /** Poster sizes hint for the trigger image. */
  sizes: string;
  className?: string;
  /** Visual size of the play affordance. */
  size?: "lg" | "sm";
  /** A custom trigger (one button element) in place of the poster and play button. */
  trigger?: React.ReactElement;
}

/**
 * Poster + play button that opens the film in a dialog. Until a film has a
 * videoUrl the dialog says so plainly instead of faking a player.
 */
export function FilmDialog({ film, sizes, className, size = "lg", trigger }: FilmDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        {trigger ?? (
          <button
            type="button"
            className={cn("group/film relative block w-full text-left", className)}
            aria-label={`Play film: ${film.title} (${film.duration})`}
          >
            <Photo image={film.poster} sizes={sizes} label="minimal" />
            <span className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors duration-500 group-hover/film:bg-black/25">
              <span
                className={cn(
                  "flex items-center justify-center rounded-full border border-white/70 text-white backdrop-blur-[2px] transition-transform duration-500 ease-cinema group-hover/film:scale-110",
                  size === "lg" ? "size-20 sm:size-24" : "size-14",
                )}
              >
                <Play className={cn("translate-x-0.5 fill-current", size === "lg" ? "size-6" : "size-4")} aria-hidden="true" />
              </span>
            </span>
            <span className="absolute right-3 bottom-3 font-sans text-xs tabular-nums text-white/80 sm:right-4 sm:bottom-4">
              {film.duration}
            </span>
          </button>
        )}
      </DialogPrimitive.Trigger>

      <AnimatePresence>
        {open ? (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-[60] bg-[#0d0c0b]/95"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content forceMount asChild>
              <motion.div
                className="fixed inset-0 z-[61] flex items-center justify-center p-4 font-sans text-[#eee6d8] outline-none sm:p-10"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                data-lenis-prevent
              >
                <div className="w-full max-w-5xl">
                  <div className="mb-3 flex items-start justify-between gap-4">
                    <div>
                      <DialogPrimitive.Title className="font-display text-xl sm:text-2xl">{film.title}</DialogPrimitive.Title>
                      <DialogPrimitive.Description className="mt-1 text-sm text-[#a39a8c]">{film.description}</DialogPrimitive.Description>
                    </div>
                    <DialogPrimitive.Close
                      className="-mr-2 inline-flex size-11 shrink-0 items-center justify-center hover:text-[#cdb78e]"
                      aria-label="Close film"
                    >
                      <X className="size-5" strokeWidth={1.5} aria-hidden="true" />
                    </DialogPrimitive.Close>
                  </div>
                  {film.videoUrl ? (
                    <video src={film.videoUrl} controls autoPlay playsInline className="aspect-video w-full bg-black" />
                  ) : (
                    <div className="relative aspect-video w-full">
                      <Photo image={film.poster} sizes="(min-width: 1024px) 64rem, 100vw" layout="fill" label="none" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 px-6 text-center">
                        <p className="font-display text-2xl">This film hasn&rsquo;t been uploaded yet</p>
                        <p className="max-w-md text-sm text-[#cfc6b8]">
                          Preview build: films will play here once the edit is delivered and added in the admin.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}
