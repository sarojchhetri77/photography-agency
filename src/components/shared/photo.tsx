import Image from "next/image";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/media";
import {
  ImagePlaceholder,
  type PlaceholderLabel,
  type PlaceholderLabelPosition,
} from "./image-placeholder";

interface PhotoProps {
  image: MediaAsset;
  /** Required: responsive sizes hint, e.g. "(min-width: 1024px) 50vw, 100vw". */
  sizes: string;
  /** Above-the-fold images only. */
  preload?: boolean;
  /**
   * "intrinsic" (default): the wrapper takes the asset's aspect ratio.
   * "fill": the wrapper fills a parent that already has a size.
   */
  layout?: "intrinsic" | "fill";
  className?: string;
  imageClassName?: string;
  label?: PlaceholderLabel;
  labelPosition?: PlaceholderLabelPosition;
  /** Set false when the caller renders <StockMark> itself (e.g. outside a parallax frame). */
  stockMark?: boolean;
}

/**
 * The only way the UI renders photography. Real `src` → next/image;
 * missing `src` → labelled placeholder with identical geometry (no layout shift).
 * Temporary stock photos carry a small "Temporary stock" mark so they can't
 * pass as client work.
 */
export function Photo({
  image,
  sizes,
  preload = false,
  layout = "intrinsic",
  className,
  imageClassName,
  label = "full",
  labelPosition,
  stockMark = true,
}: PhotoProps) {
  const style =
    layout === "intrinsic"
      ? { aspectRatio: `${image.width} / ${image.height}` }
      : undefined;

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-surface",
        layout === "fill" && "absolute inset-0",
        className,
      )}
      style={style}
      data-photo=""
    >
      {image.src ? (
        <>
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes={sizes}
            preload={preload}
            unoptimized={image.src.startsWith("blob:")}
            className={cn("object-cover", imageClassName)}
          />
          {image.stock && stockMark && label !== "none" ? (
            <StockMark belowHeader={labelPosition === "top-right"} />
          ) : null}
        </>
      ) : (
        <ImagePlaceholder
          seed={image.id}
          tone={image.tone}
          alt={image.alt}
          label={label}
          labelPosition={labelPosition}
          className={imageClassName}
        />
      )}
    </div>
  );
}

/** Marks a temporary stock photo. Exported for heroes that render it outside a transformed frame. */
export function StockMark({ belowHeader = false, className }: { belowHeader?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute right-3 z-[1] rounded-full bg-black/45 px-2 py-0.5 text-[0.625rem] font-medium tracking-[0.14em] text-white/80 uppercase backdrop-blur-sm",
        // Full-bleed heroes ask for "top-right", where the fixed header sits: drop below it.
        belowHeader ? "top-24 sm:top-28" : "top-3",
        className,
      )}
    >
      Temporary stock
    </span>
  );
}
