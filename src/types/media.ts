/** Colour study used when a photograph has not been supplied yet. */
export type PlaceholderTone =
  | "ember"
  | "dusk"
  | "sage"
  | "stone"
  | "noir"
  | "sea"
  | "linen"
  | "blush"
  | "gold";

export interface MediaAsset {
  id: string;
  /** Path under /public, remote URL, or blob: URL for local admin previews. Absent = placeholder. */
  src?: string;
  /** Describes the photograph for screen readers; also the placeholder's art-direction note. */
  alt: string;
  width: number;
  height: number;
  tone: PlaceholderTone;
  caption?: string;
  /** Temporary stock photo (not client work). The UI labels it; replace before launch. */
  stock?: boolean;
}

export interface FilmAsset {
  id: string;
  title: string;
  description: string;
  /** e.g. "4:12" */
  duration: string;
  poster: MediaAsset;
  /** Absent until the film is uploaded. */
  videoUrl?: string;
  /** A short, light, muted loop for inline previews (e.g. the home page showreel). */
  previewUrl?: string;
}

export type PublishStatus = "draft" | "published";
