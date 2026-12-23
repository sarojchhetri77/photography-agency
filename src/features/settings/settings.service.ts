import { assertMockSource } from "@/config/data-source";
import { mockInstagramPosts, mockSettings } from "@/data/mock/settings";
import { simulateLatency } from "@/lib/simulate";
import type { SiteSettings } from "@/types/engagement";
import type { MediaAsset } from "@/types/media";

export const settingsService = {
  /** BACKEND: GET /api/settings */
  async get(): Promise<SiteSettings> {
    assertMockSource("settingsService.get");
    return mockSettings;
  },

  /** BACKEND: PUT /api/settings */
  async update(settings: SiteSettings): Promise<SiteSettings> {
    assertMockSource("settingsService.update");
    await simulateLatency();
    return settings;
  },

  /** BACKEND: Instagram Graph API via a server route (token stays server-side). */
  async getInstagramPosts(): Promise<MediaAsset[]> {
    assertMockSource("settingsService.getInstagramPosts");
    return mockInstagramPosts;
  },
};
