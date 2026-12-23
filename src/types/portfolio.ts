import type { MediaAsset, PublishStatus } from "./media";

export interface Category {
  id: string;
  slug: string;
  name: string;
  /** One line used in lists. */
  summary: string;
  /** Paragraph used on the category page. */
  description: string;
  coverImage: MediaAsset;
  order: number;
  /** Categories that live elsewhere (Weddings → /weddings). */
  externalHref?: string;
}

export interface ProjectCredit {
  role: string;
  name: string;
}

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  categoryId: string;
  client?: string;
  location: string;
  /** ISO date (yyyy-mm-dd) */
  date: string;
  summary: string;
  /** Story paragraphs, in order. */
  story: string[];
  coverImage: MediaAsset;
  /** Ordered gallery. */
  gallery: MediaAsset[];
  credits: ProjectCredit[];
  featured: boolean;
  status: PublishStatus;
  updatedAt: string;
}

export interface PortfolioFilter {
  categoryId?: string;
  status?: PublishStatus | "all";
  search?: string;
}

export type PortfolioProjectInput = Omit<PortfolioProject, "id" | "updatedAt">;
