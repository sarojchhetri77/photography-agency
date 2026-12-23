import type { TeamMember } from "@/types/team";
import { asset } from "./media";

/**
 * MOCK DATA: Saki Creatives is a real studio, so team names and bios are left as
 * clearly marked placeholders rather than invented people. Replace with the real team.
 */
export const mockTeam: TeamMember[] = [
  {
    id: "team_lead",
    name: "Name to come",
    role: "Founder & lead photographer",
    bio: "Leads every commission from the first call to the final sequence.",
    portrait: asset("team_lead", "Portrait of the founder in the studio, window light", "stone", "portrait"),
  },
  {
    id: "team_second",
    name: "Name to come",
    role: "Photographer",
    bio: "Shoots alongside the founder on editorial and wedding work.",
    portrait: asset("team_second", "Portrait of the second photographer holding a camera", "ember", "portrait"),
  },
  {
    id: "team_producer",
    name: "Name to come",
    role: "Producer",
    bio: "Handles casting, locations, permits and keeping the day on time.",
    portrait: asset("team_producer", "Portrait of the producer with a call sheet", "sage", "portrait"),
  },
  {
    id: "team_post",
    name: "Name to come",
    role: "Retoucher & colourist",
    bio: "Grades and retouches every delivered frame by hand.",
    portrait: asset("team_post", "Portrait of the retoucher at a calibrated monitor", "dusk", "portrait"),
  },
];
