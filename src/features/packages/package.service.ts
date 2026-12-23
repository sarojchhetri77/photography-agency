import { assertMockSource } from "@/config/data-source";
import { mockAddOns, mockPackages } from "@/data/mock/services";
import { createId, simulateLatency } from "@/lib/simulate";
import type { PackageAddOn, WeddingPackage, WeddingPackageInput } from "@/types/commerce";

export const packageService = {
  /** BACKEND: GET /api/packages */
  async getAll(options: { includeInactive?: boolean } = {}): Promise<WeddingPackage[]> {
    assertMockSource("packageService.getAll");
    return mockPackages
      .filter((pkg) => options.includeInactive || pkg.active)
      .toSorted((a, b) => a.order - b.order);
  },

  /** BACKEND: GET /api/packages/add-ons */
  async getAddOns(): Promise<PackageAddOn[]> {
    assertMockSource("packageService.getAddOns");
    return mockAddOns;
  },

  /** BACKEND: POST /api/packages */
  async create(input: WeddingPackageInput): Promise<WeddingPackage> {
    assertMockSource("packageService.create");
    await simulateLatency();
    return { ...input, id: createId("pkg") };
  },

  /** BACKEND: PATCH /api/packages/:id */
  async update(pkg: WeddingPackage, changes: Partial<WeddingPackageInput>): Promise<WeddingPackage> {
    assertMockSource("packageService.update");
    await simulateLatency();
    return { ...pkg, ...changes };
  },

  /** BACKEND: DELETE /api/packages/:id */
  async remove(id: string): Promise<string> {
    assertMockSource("packageService.remove");
    await simulateLatency();
    return id;
  },
};
