import type { Metadata } from "next";
import { TestimonialsManager } from "@/components/admin/testimonials/testimonials-manager";

export const metadata: Metadata = { title: "Testimonials" };

export default function AdminTestimonialsPage() {
  return <TestimonialsManager />;
}
