import { assertMockSource } from "@/config/data-source";
import { mockServices } from "@/data/mock/services";
import { createId, simulateLatency } from "@/lib/simulate";
import type { Service, ServiceInput } from "@/types/commerce";

/** Photography services offered by the agency (named serviceService to avoid clashing with "service"). */
export const serviceService = {
  /** BACKEND: GET /api/services */
  async getAll(options: { includeInactive?: boolean } = {}): Promise<Service[]> {
    assertMockSource("serviceService.getAll");
    return mockServices
      .filter((service) => options.includeInactive || service.active)
      .toSorted((a, b) => a.order - b.order);
  },

  /** BACKEND: POST /api/services */
  async create(input: ServiceInput): Promise<Service> {
    assertMockSource("serviceService.create");
    await simulateLatency();
    return { ...input, id: createId("svc") };
  },

  /** BACKEND: PATCH /api/services/:id */
  async update(service: Service, changes: Partial<ServiceInput>): Promise<Service> {
    assertMockSource("serviceService.update");
    await simulateLatency();
    return { ...service, ...changes };
  },

  /** BACKEND: DELETE /api/services/:id */
  async remove(id: string): Promise<string> {
    assertMockSource("serviceService.remove");
    await simulateLatency();
    return id;
  },
};
