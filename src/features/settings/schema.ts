import { z } from "zod";

export const settingsFormSchema = z.object({
  agencyName: z.string().trim().min(2, "Add the agency name"),
  weddingName: z.string().trim().min(2, "Add the wedding brand name"),
  tagline: z.string().trim().min(5, "Add a tagline").max(120, "Keep the tagline under 120 characters"),
  contactEmail: z.email("Enter an email address like studio@example.com"),
  phone: z.string().trim().regex(/^[+()\d\s.-]{7,20}$/, "Enter a phone number with 7–20 digits"),
  studioAddress: z.string().trim().min(5, "Add the studio address"),
  city: z.string().trim().min(2, "Add the city"),
  instagramHandle: z.string().trim().regex(/^@[\w.]{1,30}$/, "Start with @, e.g. @ateliervesper"),
  instagramUrl: z.url("Enter a full URL starting with https://"),
  responseTime: z.string().trim().min(3, 'Describe your reply time, e.g. "within two working days"'),
  seoTitle: z.string().trim().min(10, "Add a default page title (10+ characters)").max(70, "Search engines cut titles after ~60–70 characters"),
  seoDescription: z.string().trim().min(50, "Write at least 50 characters").max(160, "Keep descriptions under 160 characters"),
  acceptingBookings: z.boolean(),
  bookingYear: z.number({ message: "Enter a year" }).int().min(2024, "Enter a year from 2024").max(2035, "Enter a year before 2036"),
});

export type SettingsFormValues = z.infer<typeof settingsFormSchema>;
