import { assertMockSource } from "@/config/data-source";
import { mockPreWeddingImages, mockWeddings } from "@/data/mock/weddings";
import { createId, nowIso, simulateLatency } from "@/lib/simulate";
import type { MediaAsset } from "@/types/media";
import type { Wedding, WeddingInput } from "@/types/wedding";

const byDateDesc = (a: Wedding, b: Wedding) => b.date.localeCompare(a.date);

export const weddingService = {
  /** BACKEND: GET /api/weddings?status=published */
  async getAll(options: { includeDrafts?: boolean } = {}): Promise<Wedding[]> {
    assertMockSource("weddingService.getAll");
    return mockWeddings
      .filter((wedding) => options.includeDrafts || wedding.status === "published")
      .toSorted(byDateDesc);
  },

  /** BACKEND: GET /api/weddings?featured=true */
  async getFeatured(): Promise<Wedding[]> {
    assertMockSource("weddingService.getFeatured");
    return mockWeddings.filter((w) => w.featured && w.status === "published").toSorted(byDateDesc);
  },

  /** BACKEND: GET /api/weddings/by-slug/:slug */
  async getBySlug(slug: string): Promise<Wedding | null> {
    assertMockSource("weddingService.getBySlug");
    return mockWeddings.find((wedding) => wedding.slug === slug && wedding.status === "published") ?? null;
  },

  /** BACKEND: GET /api/weddings/:id */
  async getById(id: string): Promise<Wedding | null> {
    assertMockSource("weddingService.getById");
    return mockWeddings.find((wedding) => wedding.id === id) ?? null;
  },

  /** BACKEND: GET /api/media?collection=pre-wedding */
  async getPreWeddingImages(): Promise<MediaAsset[]> {
    assertMockSource("weddingService.getPreWeddingImages");
    return mockPreWeddingImages;
  },

  /** BACKEND: POST /api/weddings */
  async create(input: WeddingInput): Promise<Wedding> {
    assertMockSource("weddingService.create");
    await simulateLatency();
    return { ...input, id: createId("wed"), updatedAt: nowIso() };
  },

  /** BACKEND: PATCH /api/weddings/:id */
  async update(wedding: Wedding, changes: Partial<WeddingInput>): Promise<Wedding> {
    assertMockSource("weddingService.update");
    await simulateLatency();
    return { ...wedding, ...changes, updatedAt: nowIso() };
  },

  /** BACKEND: PUT /api/weddings/:id/gallery { imageIds } */
  async reorderGallery(wedding: Wedding, imageIds: string[]): Promise<Wedding> {
    assertMockSource("weddingService.reorderGallery");
    await simulateLatency(250, 450);
    const byId = new Map(wedding.gallery.map((image) => [image.id, image]));
    return { ...wedding, gallery: imageIds.flatMap((id) => byId.get(id) ?? []), updatedAt: nowIso() };
  },

  /** BACKEND: DELETE /api/weddings/:id */
  async remove(id: string): Promise<string> {
    assertMockSource("weddingService.remove");
    await simulateLatency();
    return id;
  },
};
