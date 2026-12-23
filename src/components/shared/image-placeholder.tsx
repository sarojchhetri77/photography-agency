import { Aperture } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PlaceholderTone } from "@/types/media";

/**
 * Art-directed stand-in for a photograph that hasn't been supplied yet.
 * Each one is a deterministic light study (seeded by the asset ID) plus a
 * visible label, so it can never be mistaken for real client work.
 */

interface ToneSpec {
  from: string;
  to: string;
  light: string;
  haze: string;
  ink: "light" | "dark";
}

const TONES: Record<PlaceholderTone, ToneSpec> = {
  ember: { from: "#4a2c1b", to: "#130d0a", light: "#e3ac6e", haze: "#8d4d2b", ink: "light" },
  dusk: { from: "#352c40", to: "#141219", light: "#dba08a", haze: "#6f5170", ink: "light" },
  sage: { from: "#39402f", to: "#121510", light: "#d3d0a8", haze: "#61704f", ink: "light" },
  stone: { from: "#433e37", to: "#151413", light: "#d8cbb4", haze: "#72685b", ink: "light" },
  noir: { from: "#26221f", to: "#0c0b0a", light: "#9a8873", haze: "#3d352e", ink: "light" },
  sea: { from: "#304248", to: "#10171a", light: "#b2c7ca", haze: "#4a646e", ink: "light" },
  gold: { from: "#a77a43", to: "#3d2a1b", light: "#f7dba3", haze: "#d0a262", ink: "light" },
  linen: { from: "#eadcc7", to: "#b8a283", light: "#fff8ec", haze: "#d9c3a3", ink: "dark" },
  blush: { from: "#e2c3b2", to: "#a47f6c", light: "#fde9dd", haze: "#cb9e8a", ink: "dark" },
};

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function composition(seed: string, tone: ToneSpec): string {
  const h = hash(seed);
  const x = 18 + (h % 64); // light source x: 18–81%
  const y = 12 + ((h >>> 7) % 46); // light source y: 12–57%
  const angle = 150 + ((h >>> 13) % 60); // base gradient angle
  const horizon = 55 + ((h >>> 19) % 25); // horizon line: 55–79%
  return [
    `radial-gradient(ellipse 55% 42% at ${x}% ${y}%, ${tone.light}e6 0%, ${tone.light}00 70%)`,
    `radial-gradient(ellipse 120% 60% at ${100 - x}% 105%, ${tone.haze}cc 0%, ${tone.haze}00 70%)`,
    `linear-gradient(180deg, transparent ${horizon - 1}%, ${tone.to}33 ${horizon}%, transparent ${horizon + 18}%)`,
    `radial-gradient(ellipse at 50% 50%, transparent 55%, #00000059 100%)`,
    `linear-gradient(${angle}deg, ${tone.from}, ${tone.to})`,
  ].join(", ");
}

export type PlaceholderLabel = "full" | "minimal" | "none";
export type PlaceholderLabelPosition = "bottom-left" | "top-right";

interface ImagePlaceholderProps {
  seed: string;
  tone: PlaceholderTone;
  alt: string;
  label?: PlaceholderLabel;
  labelPosition?: PlaceholderLabelPosition;
  className?: string;
}

export function ImagePlaceholder({ seed, tone, alt, label = "full", labelPosition = "bottom-left", className }: ImagePlaceholderProps) {
  const spec = TONES[tone];
  return (
    <div
      role="img"
      aria-label={`${alt} (placeholder image)`}
      className={cn("grain absolute inset-0 overflow-hidden", className)}
      style={{ backgroundImage: composition(seed, spec) }}
    >
      {label !== "none" ? (
        <div
          aria-hidden="true"
          className={cn(
            "absolute z-10 flex max-w-full items-start gap-2 p-3 font-sans text-[0.6875rem] leading-snug sm:p-4",
            labelPosition === "bottom-left" ? "bottom-0 left-0" : "top-20 right-[clamp(0.5rem,3vw,3.25rem)] sm:top-24",
            spec.ink === "light" ? "text-white/70" : "text-black/55",
          )}
        >
          <Aperture className="mt-px size-3.5 shrink-0" strokeWidth={1.5} />
          {label === "full" ? (
            <span className="line-clamp-2 max-w-[42ch]">
              <span className="font-medium">Image to come.</span> {alt}
            </span>
          ) : (
            <span className="font-medium">Image to come</span>
          )}
        </div>
      ) : null}
    </div>
  );
}
