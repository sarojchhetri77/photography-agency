import { z } from "zod";

export const testimonialFormSchema = z.object({
  quote: z.string().trim().min(20, "The quote should be at least 20 characters").max(600, "Keep the quote under 600 characters"),
  author: z.string().trim().min(2, "Add who said it"),
  context: z.string().trim().min(2, 'Add context, e.g. "Married in Sintra"'),
  scope: z.enum(["agency", "wedding"]),
  published: z.boolean(),
});

export type TestimonialFormValues = z.infer<typeof testimonialFormSchema>;
