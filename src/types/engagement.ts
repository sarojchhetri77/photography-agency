export type TestimonialScope = "agency" | "wedding";

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  /** e.g. "Married at Villa Ombra, Lake Como" or "Creative director, Ardent Supply" */
  context: string;
  scope: TestimonialScope;
  /** The portfolio project this quote is about, so its photographs can sit beside it. */
  projectId?: string;
  /** Featured quotes get the full pinned reading on the home page (up to three). */
  featured?: boolean;
  published: boolean;
  createdAt: string;
}

export type TestimonialInput = Omit<Testimonial, "id" | "createdAt">;

export const ENQUIRY_STATUSES = ["new", "contacted", "booked", "archived"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

interface EnquiryBase {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
  /** "seed" = mock data; "demo-form" = submitted from a public form in this browser. */
  source: "seed" | "demo-form";
}

export interface GeneralEnquiry extends EnquiryBase {
  kind: "general";
  service: string;
  eventDate?: string;
  location?: string;
}

export interface WeddingEnquiry extends EnquiryBase {
  kind: "wedding";
  partnerName: string;
  weddingDate: string;
  venue?: string;
  location: string;
  guestCount: number;
  services: string[];
  budget: string;
}

export type Enquiry = GeneralEnquiry | WeddingEnquiry;
export type EnquiryKind = Enquiry["kind"];

export interface SiteSettings {
  agencyName: string;
  weddingName: string;
  tagline: string;
  contactEmail: string;
  phone: string;
  studioAddress: string;
  city: string;
  /** Where the studio stands, for the sunset time on the about page. */
  location: { latitude: number; longitude: number; timeZone: string };
  instagramHandle: string;
  instagramUrl: string;
  responseTime: string;
  seoTitle: string;
  seoDescription: string;
  acceptingBookings: boolean;
  bookingYear: number;
}
