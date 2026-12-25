import type { MediaAsset } from "./media";

/** A photography service offered by the agency. */
export interface Service {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  deliverables: string[];
  /** Starting price in whole currency units. */
  startingPrice: number;
  image: MediaAsset;
  /** Portfolio category that shows this kind of work. */
  categoryId?: string;
  order: number;
  active: boolean;
}

export type ServiceInput = Omit<Service, "id">;

export interface WeddingPackage {
  id: string;
  name: string;
  tagline: string;
  price: number;
  /** Coverage, e.g. "8 hours" or "Two days". */
  coverage: string;
  photographers: number;
  includes: string[];
  highlighted: boolean;
  order: number;
  active: boolean;
}

export type WeddingPackageInput = Omit<WeddingPackage, "id">;

export interface PackageAddOn {
  id: string;
  name: string;
  description: string;
  price: number;
}
