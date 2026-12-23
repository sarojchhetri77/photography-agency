import type { FilmAsset, MediaAsset, PlaceholderTone } from "@/types/media";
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

export function asset(id: string, alt: string, tone: PlaceholderTone, ratio: Ratio = "landscape", caption?: string): MediaAsset {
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

/**
 * TEMPORARY: the home page showreel. A free Pexels stock clip ("A photographer
 * and a model during a photo session", pexels.com/video/7963099) stands in
 * until the studio cuts its own reel. Hotlinked: a 720p file for the muted
 * inline loop and 1080p for the player. Replace with files under /public/video.
 */
export const showreel: FilmAsset = {
  id: "film_showreel",
  title: "Studio reel",
  description: "Temporary stock clip from Pexels, standing in for the studio's own reel.",
  duration: "0:08",
  poster: {
    id: "film_showreel_poster",
    src: "https://images.pexels.com/videos/7963099/pexels-photo-7963099.jpeg?auto=compress&cs=tinysrgb&w=1920",
    alt: "A photographer at work with a model on set",
    width: 1920,
    height: 1080,
    tone: "noir",
    stock: true,
  },
  previewUrl: "https://videos.pexels.com/video-files/7963099/7963099-hd_1280_720_25fps.mp4",
  videoUrl: "https://videos.pexels.com/video-files/7963099/7963099-hd_1920_1080_25fps.mp4",
};
