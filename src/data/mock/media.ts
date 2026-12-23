import type { MediaAsset, PlaceholderTone } from "@/types/media";
import { stockPhoto } from "./stock";

/**
 * MOCK DATA: no photographs have been supplied yet. Assets borrow temporary
 * Unsplash stock (see ./stock.ts), flagged `stock: true` and labelled in the UI.
 * With NEXT_PUBLIC_STOCK_PHOTOS=off, or for ids without a stock pool (team),
 * they render as labelled placeholders. To use real work, add files under
 * /public/images and set `src` (e.g. "/images/wedding/amara-teo/01.jpg").
 */

export const RATIOS = {
  portrait: [1600, 2000], // 4:5
  tall: [1600, 2400], // 2:3
  landscape: [2400, 1600], // 3:2
  wide: [2400, 1350], // 16:9
  cinema: [2400, 1020], // 2.35:1
  square: [1800, 1800],
} as const;

export type Ratio = keyof typeof RATIOS;

export function asset(
  id: string,
  alt: string,
  tone: PlaceholderTone,
  ratio: Ratio = "landscape",
  caption?: string,
): MediaAsset {
  const [width, height] = RATIOS[ratio];
  const src = stockPhoto(id, width, height);
  return src ? { id, alt, tone, width, height, caption, src, stock: true } : { id, alt, tone, width, height, caption };
}

/** Build an ordered gallery from [alt, ratio, tone?] tuples. */
export function gallery(
  prefix: string,
  defaultTone: PlaceholderTone,
  shots: Array<[alt: string, ratio: Ratio, tone?: PlaceholderTone]>,
): MediaAsset[] {
  return shots.map(([alt, ratio, tone], index) =>
    asset(`${prefix}_${String(index + 1).padStart(2, "0")}`, alt, tone ?? defaultTone, ratio),
  );
}

/** Real photograph for the home page's "Through the lens" print. */
export const lensFeature: MediaAsset = {
  id: "lens_mardi_himal",
  src: "/images/main-site/mardi-himal-base-camp.jpg",
  alt: "A trekker in sunglasses and a grey jacket beside the Mardi Himal Base Camp sign, prayer flags overhead",
  width: 1800,
  height: 2400,
  tone: "stone",
  caption: "Mardi Himal Base Camp, Nepal",
};
