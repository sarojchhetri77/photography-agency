import { z } from "zod";

const phonePattern = /^[+()\d\s.-]{7,20}$/;

const optionalPhone = z
  .string()
  .trim()
  .refine((value) => value === "" || phonePattern.test(value), {
    message: "Enter a phone number with 7–20 digits, e.g. +351 912 345 678",
  });

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export const PHOTOGRAPHY_SERVICES = [
  "Editorial & fashion",
  "Portraiture",
  "Brand & campaign",
  "Events",
  "Interiors & architecture",
  "Something else",
] as const;

export const generalEnquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  email: z.email("Enter an email address like name@example.com"),
  phone: optionalPhone,
  service: z.string().min(1, "Choose the kind of photography you need"),
  eventDate: z
    .string()
    .refine((value) => value === "" || value >= todayIso(), { message: "Choose a date in the future" }),
  location: z.string().trim().max(120, "Keep the location under 120 characters"),
  message: z
    .string()
    .trim()
    .min(20, "Tell us a little more: at least 20 characters")
    .max(2000, "Keep your message under 2,000 characters"),
});

export type GeneralEnquiryInput = z.infer<typeof generalEnquirySchema>;

export const WEDDING_SERVICES = [
  "Wedding photography",
  "Wedding film",
  "Pre-wedding session",
  "Rehearsal dinner",
  "Fine-art album",
] as const;

export const BUDGET_RANGES = [
  "€3,000–€6,000",
  "€6,000–€9,000",
  "€9,000–€12,000",
  "€12,000+",
  "Not sure yet",
] as const;

export const weddingEnquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  partnerName: z.string().trim().min(2, "Enter your partner's name"),
  email: z.email("Enter an email address like name@example.com"),
  phone: optionalPhone,
  weddingDate: z
    .string()
    .min(1, "Choose your wedding date, or an approximate one")
    .refine((value) => value >= todayIso(), { message: "Choose a date in the future" }),
  venue: z.string().trim().max(120, "Keep the venue under 120 characters"),
  location: z.string().trim().min(2, "Tell us where the wedding will be"),
  guestCount: z
    .number({ message: "Enter an estimated number of guests" })
    .int("Use a whole number")
    .min(1, "Enter at least 1 guest")
    .max(2000, "For more than 2,000 guests, mention it in the message"),
  services: z.array(z.string()).min(1, "Choose at least one service"),
  budget: z.enum(BUDGET_RANGES, { message: "Choose a budget range" }),
  message: z.string().trim().max(3000, "Keep this under 3,000 characters"),
});

export type WeddingEnquiryInput = z.infer<typeof weddingEnquirySchema>;
