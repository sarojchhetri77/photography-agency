import { RevealImage } from "@/components/animations/reveal-image";
import { LightboxGroup, LightboxTrigger } from "@/components/shared/lightbox";
import { Photo } from "@/components/shared/photo";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/media";

type Row =
  | { kind: "full"; items: [number] }
  | { kind: "pair"; items: [number, number] }
  | { kind: "single"; items: [number]; align: "left" | "right" };

/**
 * Groups an ordered gallery into editorial rows by aspect ratio: wide frames
 * run full-bleed, portrait frames pair up, and leftovers sit off-centre.
 * Order is always preserved.
 */
function toRows(images: MediaAsset[]): Row[] {
  const rows: Row[] = [];
  let i = 0;
  let side: "left" | "right" = "right";
  while (i < images.length) {
    const current = images[i]!;
    const next = images[i + 1];
    const isWide = current.width / current.height >= 1.45;
    const isPortrait = current.height > current.width;
    if (isWide) {
      rows.push({ kind: "full", items: [i] });
      i += 1;
    } else if (next && (isPortrait || current.width === current.height) && next.height >= next.width) {
      rows.push({ kind: "pair", items: [i, i + 1] });
      i += 2;
    } else {
      rows.push({ kind: "single", items: [i], align: side });
      side = side === "right" ? "left" : "right";
      i += 1;
    }
  }
  return rows;
}

interface EditorialGalleryProps {
  images: MediaAsset[];
  label: string;
  /** Wider gutters and soft mats for the wedding site. */
  variant?: "agency" | "wedding";
  /** Frame numbers, one per image: each print gets the anchor `#frame-07` and a caption with its number and description. */
  frames?: string[];
}

function FrameCaption({ frame, image, className }: { frame?: string; image: MediaAsset; className?: string }) {
  if (!frame) return null;
  return (
    <figcaption className={cn("mt-3 flex gap-4 font-sans text-sm text-muted-foreground", className)}>
      <span className="shrink-0 text-[#c9a26b]/80 tabular-nums">{frame}</span>
      {/* The description is of the studio's own photograph, so it waits while temporary stock stands in. */}
      {image.stock ? null : <span className="max-w-[48ch]">{image.alt}</span>}
    </figcaption>
  );
}

export function EditorialGallery({ images, label, variant = "agency", frames }: EditorialGalleryProps) {
  const rows = toRows(images);
  const anchor = (index: number) => (frames?.[index] ? `frame-${frames[index]}` : undefined);

  return (
    <LightboxGroup images={images} label={label}>
      <div className={cn("space-y-4 sm:space-y-8 lg:space-y-14", variant === "wedding" && "lg:space-y-20")}>
        {rows.map((row) => {
          if (row.kind === "full") {
            const [index] = row.items;
            return (
              <figure key={images[index]!.id} id={anchor(index)} className={cn(variant === "agency" ? "" : "shell")}>
                <RevealImage>
                  <LightboxTrigger index={index}>
                    <Photo image={images[index]!} sizes="100vw" />
                  </LightboxTrigger>
                </RevealImage>
                <FrameCaption frame={frames?.[index]} image={images[index]!} className={variant === "agency" ? "shell" : undefined} />
              </figure>
            );
          }
          if (row.kind === "pair") {
            const [a, b] = row.items;
            return (
              <div key={images[a]!.id} className="shell grid grid-cols-2 items-end gap-4 sm:gap-8 lg:gap-14">
                {[a, b].map((index, n) => (
                  <figure key={images[index]!.id} id={anchor(index)} className={cn(n === 1 && "lg:mb-24")}>
                    <RevealImage delay={n * 0.12}>
                      <LightboxTrigger index={index}>
                        <Photo image={images[index]!} sizes="(min-width: 640px) 45vw, 50vw" />
                      </LightboxTrigger>
                    </RevealImage>
                    <FrameCaption frame={frames?.[index]} image={images[index]!} />
                  </figure>
                ))}
              </div>
            );
          }
          const [index] = row.items;
          return (
            <div key={images[index]!.id} className="shell grid lg:grid-cols-12">
              <figure id={anchor(index)} className={cn("lg:col-span-7", row.align === "right" ? "lg:col-start-6" : "lg:col-start-1")}>
                <RevealImage direction={row.align === "right" ? "left" : "right"}>
                  <LightboxTrigger index={index}>
                    <Photo image={images[index]!} sizes="(min-width: 1024px) 58vw, 100vw" />
                  </LightboxTrigger>
                </RevealImage>
                <FrameCaption frame={frames?.[index]} image={images[index]!} />
              </figure>
            </div>
          );
        })}
      </div>
    </LightboxGroup>
  );
}
