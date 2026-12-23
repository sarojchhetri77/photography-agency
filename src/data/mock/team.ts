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
    portrait: asset("team_lead", "Hands holding a camera with a long lens (temporary stock; founder's portrait to come)", "stone", "portrait"),
  },
  {
    id: "team_second",
    name: "Name to come",
    role: "Photographer",
    bio: "Shoots alongside the founder on editorial and wedding work.",
    portrait: asset("team_second", "A camera held up against the sun (temporary stock; portrait to come)", "ember", "portrait"),
  },
  {
    id: "team_producer",
    name: "Name to come",
    role: "Producer",
    bio: "Handles casting, locations, permits and keeping the day on time.",
    portrait: asset("team_producer", "A handwritten shoot checklist (temporary stock; portrait to come)", "sage", "portrait"),
  },
  {
    id: "team_post",
    name: "Name to come",
    role: "Retoucher & colourist",
    bio: "Grades and retouches every delivered frame by hand.",
    portrait: asset("team_post", "An editing timeline on a monitor (temporary stock; portrait to come)", "dusk", "portrait"),
  },
];
