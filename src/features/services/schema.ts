import { z } from "zod";

export const serviceFormSchema = z.object({
  name: z.string().trim().min(2, "Add a service name"),
  summary: z.string().trim().min(10, "Write a short summary (10+ characters)").max(160, "Keep the summary under 160 characters"),
  description: z.string().trim().min(20, "Describe the service (20+ characters)"),
  deliverablesText: z.string().trim().min(1, "List at least one deliverable, one per line"),
  startingPrice: z.number({ message: "Enter a starting price" }).min(0, "Price can't be negative").max(1_000_000, "Check the price"),
  active: z.boolean(),
});

export type ServiceFormValues = z.infer<typeof serviceFormSchema>;

export function lines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}
