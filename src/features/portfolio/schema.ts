import { z } from "zod";

const slug = z
  .string()
  .trim()
  .min(2, "Add a URL slug")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens, e.g. salt-and-silk");

/** Admin project form. Story is edited as text (blank line between paragraphs). */
export const projectFormSchema = z.object({
  title: z.string().trim().min(2, "Add a title"),
  slug,
  categoryId: z.string().min(1, "Choose a category"),
  client: z.string().trim().max(80, "Keep the client name under 80 characters"),
  location: z.string().trim().min(2, "Add a location"),
  date: z.string().min(1, "Choose the shoot date"),
  summary: z.string().trim().min(10, "Write a one-line summary (10+ characters)").max(240, "Keep the summary under 240 characters"),
  storyText: z.string().trim().max(5000, "Keep the story under 5,000 characters"),
  featured: z.boolean(),
  status: z.enum(["draft", "published"]),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;

export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
