import Image from "next/image";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/media";
import { ImagePlaceholder, type PlaceholderLabel, type PlaceholderLabelPosition } from "./image-placeholder";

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
}

/**
 * The only way the UI renders photography. Real `src` → next/image;
 * missing `src` → labelled placeholder with identical geometry (no layout shift).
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
}: PhotoProps) {
  const style = layout === "intrinsic" ? { aspectRatio: `${image.width} / ${image.height}` } : undefined;

  return (
    <div
      className={cn("relative overflow-hidden bg-surface", layout === "fill" && "absolute inset-0", className)}
      style={style}
      data-photo=""
    >
      {image.src ? (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          preload={preload}
          unoptimized={image.src.startsWith("blob:")}
          className={cn("object-cover", imageClassName)}
        />
      ) : (
        <ImagePlaceholder seed={image.id} tone={image.tone} alt={image.alt} label={label} labelPosition={labelPosition} className={imageClassName} />
      )}
    </div>
  );
}
