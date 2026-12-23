import { createId, simulateLatency } from "@/lib/simulate";
import type { MediaAsset, PlaceholderTone } from "@/types/media";

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) return "Use a JPG, PNG, WebP or AVIF image.";
  if (file.size > MAX_IMAGE_BYTES) return "Images must be 15 MB or smaller.";
  return null;
}

async function readDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve({ width: img.naturalWidth || 1600, height: img.naturalHeight || 1200 });
    img.onerror = () => resolve({ width: 1600, height: 1200 });
    img.src = url;
  });
}

export const mediaService = {
  /**
   * DEMO ONLY: creates a local object URL so the image can be previewed.
   * Nothing is uploaded; the preview disappears on refresh.
   * BACKEND: POST /api/media (multipart or signed upload URL) → MediaAsset with a permanent src.
   */
  async upload(file: File, alt = "", tone: PlaceholderTone = "stone"): Promise<MediaAsset> {
    const error = validateImageFile(file);
    if (error) throw new Error(error);
    const src = URL.createObjectURL(file);
    const [{ width, height }] = await Promise.all([readDimensions(src), simulateLatency(300, 600)]);
    return {
      id: createId("img"),
      src,
      alt: alt || file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
      width,
      height,
      tone,
    };
  },

  release(asset: MediaAsset): void {
    if (asset.src?.startsWith("blob:")) URL.revokeObjectURL(asset.src);
  },
};
