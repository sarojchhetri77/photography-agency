import { assertMockSource } from "@/config/data-source";
import { mockTeam } from "@/data/mock/team";
import type { TeamMember } from "@/types/team";

export const teamService = {
  /** BACKEND: GET /api/team */
  async getAll(): Promise<TeamMember[]> {
    assertMockSource("teamService.getAll");
    return mockTeam;
  },
};
