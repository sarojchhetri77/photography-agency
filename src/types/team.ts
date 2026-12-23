import type { MediaAsset } from "./media";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  portrait: MediaAsset;
}
