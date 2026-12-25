import type { Metadata } from "next";
import { EnquiriesManager } from "@/components/admin/enquiries/enquiries-manager";

export const metadata: Metadata = { title: "Enquiries" };

export default function AdminEnquiriesPage() {
  return <EnquiriesManager />;
}
