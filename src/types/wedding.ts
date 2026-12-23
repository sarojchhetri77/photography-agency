import type { FilmAsset, MediaAsset, PublishStatus } from "./media";

export interface WeddingChapter {
  title: string;
  text: string;
  /** IDs from the wedding gallery shown with this chapter. */
  imageIds: string[];
}

export interface Wedding {
  id: string;
  slug: string;
  partnerOne: string;
  partnerTwo: string;
  location: string;
  venue: string;
  /** ISO date (yyyy-mm-dd) */
  date: string;
  summary: string;
  description: string[];
  chapters: WeddingChapter[];
  coverImage: MediaAsset;
  /** Ordered gallery. */
  gallery: MediaAsset[];
  film?: FilmAsset;
  quote?: string;
  featured: boolean;
  status: PublishStatus;
  updatedAt: string;
}

export type WeddingInput = Omit<Wedding, "id" | "updatedAt">;
