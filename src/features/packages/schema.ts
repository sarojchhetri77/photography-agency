import { z } from "zod";

export const packageFormSchema = z.object({
  name: z.string().trim().min(2, "Add a collection name"),
  tagline: z.string().trim().min(10, "Write a short tagline (10+ characters)").max(160, "Keep the tagline under 160 characters"),
  price: z.number({ message: "Enter a price" }).min(0, "Price can't be negative").max(1_000_000, "Check the price"),
  coverage: z.string().trim().min(2, 'Describe the coverage, e.g. "8 hours"'),
  photographers: z.number({ message: "Enter a number" }).int("Use a whole number").min(1, "At least 1 photographer").max(6, "Up to 6 photographers"),
  includesText: z.string().trim().min(1, "List at least one inclusion, one per line"),
  highlighted: z.boolean(),
  active: z.boolean(),
});

export type PackageFormValues = z.infer<typeof packageFormSchema>;
