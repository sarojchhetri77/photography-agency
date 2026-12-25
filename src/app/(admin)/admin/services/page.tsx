import type { Metadata } from "next";
import { ServicesManager } from "@/components/admin/services/services-manager";

export const metadata: Metadata = { title: "Services" };

export default function AdminServicesPage() {
  return <ServicesManager />;
}
