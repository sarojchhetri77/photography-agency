import { z } from "zod";

export const weddingFormSchema = z.object({
  partnerOne: z.string().trim().min(1, "Add the first partner's name"),
  partnerTwo: z.string().trim().min(1, "Add the second partner's name"),
  slug: z
    .string()
    .trim()
    .min(2, "Add a URL slug")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens, e.g. amara-and-teo"),
  location: z.string().trim().min(2, "Add a location"),
  venue: z.string().trim().min(2, "Add the venue"),
  date: z.string().min(1, "Choose the wedding date"),
  summary: z.string().trim().min(10, "Write a one-line summary (10+ characters)").max(240, "Keep the summary under 240 characters"),
  descriptionText: z.string().trim().max(5000, "Keep the story under 5,000 characters"),
  quote: z.string().trim().max(240, "Keep the quote under 240 characters"),
  featured: z.boolean(),
  status: z.enum(["draft", "published"]),
});

export type WeddingFormValues = z.infer<typeof weddingFormSchema>;
