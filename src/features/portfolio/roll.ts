import type { MediaAsset } from "@/types/media";
import type { PortfolioProject } from "@/types/portfolio";

/** Frames in one strip of the contact sheet (35mm is cut in sixes). */
export const STRIP = 6;

/** Where the select can fall among a strip's frames, so the marks don't line up from row to row. */
const SELECT_AT = [2, 4, 1, 3, 0];

/** A project's shoot as it sits on the light table. */
export interface Roll {
  /** Every frame: the gallery in order with the cover (the select) among them. The first six are the project's strip. */
  frames: MediaAsset[];
  /** Index of the cover in `frames`. */
  select: number;
  /** Edge number of the first frame. */
  first: number;
}

function hash(value: string) {
  let h = 0;
  for (const ch of value) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/**
 * The project's roll. Derived from its id alone, so the same strip (frame
 * order, select, edge numbers) appears on /portfolio, its category page and
 * its own page.
 */
export function rollOf(project: PortfolioProject): Roll {
  const h = hash(project.id);
  const select = Math.min(SELECT_AT[h % SELECT_AT.length]!, Math.min(project.gallery.length, STRIP - 1));
  return {
    frames: [...project.gallery.slice(0, select), project.coverImage, ...project.gallery.slice(select)],
    select,
    first: 4 + (Math.floor(h / SELECT_AT.length) % 24),
  };
}

/** The edge number printed beside frame `index` of the roll, e.g. "07". */
export function edgeNumber(roll: Roll, index: number) {
  return String(roll.first + index).padStart(2, "0");
}
