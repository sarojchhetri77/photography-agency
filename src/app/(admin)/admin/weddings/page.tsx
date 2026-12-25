import type { Metadata } from "next";
import { WeddingsManager } from "@/components/admin/weddings/weddings-manager";

export const metadata: Metadata = { title: "Weddings" };

export default function AdminWeddingsPage() {
  return <WeddingsManager />;
}
