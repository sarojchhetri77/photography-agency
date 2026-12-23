import { assertMockSource } from "@/config/data-source";
import { mockEnquiries } from "@/data/mock/enquiries";
import {
  SimulatedRequestError,
  createId,
  nowIso,
  shouldSimulateFailure,
  simulateLatency,
} from "@/lib/simulate";
import type { Enquiry, EnquiryStatus, GeneralEnquiry, WeddingEnquiry } from "@/types/engagement";
import {
  type GeneralEnquiryInput,
  type WeddingEnquiryInput,
  generalEnquirySchema,
  weddingEnquirySchema,
} from "./schema";
import { demoSubmissions } from "./demo-submissions";

export type EnquiryCreateInput =
  | { kind: "general"; data: GeneralEnquiryInput }
  | { kind: "wedding"; data: WeddingEnquiryInput };

export const enquiryService = {
  /** BACKEND: GET /api/enquiries */
  async getAll(): Promise<Enquiry[]> {
    assertMockSource("enquiryService.getAll");
    return mockEnquiries;
  },

  /**
   * BACKEND: POST /api/enquiries (then send notification email server-side).
   * Mock mode: validates, waits, and keeps a copy in this browser's localStorage
   * so it can be loaded into the demo admin inbox. Nothing is sent anywhere.
   */
  async create(input: EnquiryCreateInput): Promise<Enquiry> {
    assertMockSource("enquiryService.create");
    await simulateLatency(600, 900);

    if (shouldSimulateFailure(input.data.message)) {
      throw new SimulatedRequestError(
        "The enquiry couldn't be submitted. Check your connection and try again.",
      );
    }

    const base = { id: createId("enq"), status: "new" as const, createdAt: nowIso(), source: "demo-form" as const };
    let enquiry: Enquiry;

    if (input.kind === "general") {
      const data = generalEnquirySchema.parse(input.data);
      enquiry = {
        ...base,
        kind: "general",
        name: data.name,
        email: data.email,
        phone: data.phone || undefined,
        service: data.service,
        eventDate: data.eventDate || undefined,
        location: data.location || undefined,
        message: data.message,
      } satisfies GeneralEnquiry;
    } else {
      const data = weddingEnquirySchema.parse(input.data);
      enquiry = {
        ...base,
        kind: "wedding",
        name: data.name,
        partnerName: data.partnerName,
        email: data.email,
        phone: data.phone || undefined,
        weddingDate: data.weddingDate,
        venue: data.venue || undefined,
        location: data.location,
        guestCount: data.guestCount,
        services: data.services,
        budget: data.budget,
        message: data.message,
      } satisfies WeddingEnquiry;
    }

    demoSubmissions.add(enquiry);
    return enquiry;
  },

  /** BACKEND: PATCH /api/enquiries/:id { status } */
  async updateStatus(enquiry: Enquiry, status: EnquiryStatus): Promise<Enquiry> {
    assertMockSource("enquiryService.updateStatus");
    await simulateLatency(250, 450);
    return { ...enquiry, status };
  },

  /** BACKEND: DELETE /api/enquiries/:id */
  async remove(id: string): Promise<string> {
    assertMockSource("enquiryService.remove");
    await simulateLatency(300, 500);
    return id;
  },
};
