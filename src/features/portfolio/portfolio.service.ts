import { assertMockSource } from "@/config/data-source";
import { mockCategories } from "@/data/mock/categories";
import { mockProjects } from "@/data/mock/projects";
import { createId, nowIso, simulateLatency } from "@/lib/simulate";
import type { Category, PortfolioFilter, PortfolioProject, PortfolioProjectInput } from "@/types/portfolio";

const byDateDesc = (a: PortfolioProject, b: PortfolioProject) => b.date.localeCompare(a.date);

/** Projects per category id, for the portfolio's category counts. */
export function countByCategory(projects: PortfolioProject[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const project of projects) counts[project.categoryId] = (counts[project.categoryId] ?? 0) + 1;
  return counts;
}

export const portfolioService = {
  /** BACKEND: GET /api/categories */
  async getCategories(): Promise<Category[]> {
    assertMockSource("portfolioService.getCategories");
    return mockCategories.toSorted((a, b) => a.order - b.order);
  },

  /** BACKEND: GET /api/categories/:slug */
  async getCategoryBySlug(slug: string): Promise<Category | null> {
    assertMockSource("portfolioService.getCategoryBySlug");
    return mockCategories.find((category) => category.slug === slug) ?? null;
  },

  /** BACKEND: GET /api/projects?category=&status=&q= (public pages pass status "published") */
  async getAll(filter: PortfolioFilter = { status: "published" }): Promise<PortfolioProject[]> {
    assertMockSource("portfolioService.getAll");
    const search = filter.search?.trim().toLowerCase();
    return mockProjects
      .filter((project) => {
        if (filter.categoryId && project.categoryId !== filter.categoryId) return false;
        if (filter.status && filter.status !== "all" && project.status !== filter.status) return false;
        if (search && !`${project.title} ${project.client ?? ""} ${project.location}`.toLowerCase().includes(search)) return false;
        return true;
      })
      .toSorted(byDateDesc);
  },

  /** BACKEND: GET /api/projects?featured=true */
  async getFeatured(): Promise<PortfolioProject[]> {
    assertMockSource("portfolioService.getFeatured");
    return mockProjects.filter((p) => p.featured && p.status === "published").toSorted(byDateDesc);
  },

  /** BACKEND: GET /api/projects/:id */
  async getById(id: string): Promise<PortfolioProject | null> {
    assertMockSource("portfolioService.getById");
    return mockProjects.find((project) => project.id === id) ?? null;
  },

  /** BACKEND: GET /api/projects/by-slug/:slug */
  async getBySlug(slug: string): Promise<PortfolioProject | null> {
    assertMockSource("portfolioService.getBySlug");
    return mockProjects.find((project) => project.slug === slug && project.status === "published") ?? null;
  },

  /** BACKEND: POST /api/projects. Mock: returns the new record; the caller keeps it in local state. */
  async create(input: PortfolioProjectInput): Promise<PortfolioProject> {
    assertMockSource("portfolioService.create");
    await simulateLatency();
    return { ...input, id: createId("proj"), updatedAt: nowIso() };
  },

  /** BACKEND: PATCH /api/projects/:id */
  async update(project: PortfolioProject, changes: Partial<PortfolioProjectInput>): Promise<PortfolioProject> {
    assertMockSource("portfolioService.update");
    await simulateLatency();
    return { ...project, ...changes, updatedAt: nowIso() };
  },

  /** BACKEND: PUT /api/projects/:id/gallery { imageIds } */
  async reorderGallery(project: PortfolioProject, imageIds: string[]): Promise<PortfolioProject> {
    assertMockSource("portfolioService.reorderGallery");
    await simulateLatency(250, 450);
    const byId = new Map(project.gallery.map((image) => [image.id, image]));
    const gallery = imageIds.flatMap((id) => byId.get(id) ?? []);
    return { ...project, gallery, updatedAt: nowIso() };
  },

  /** BACKEND: DELETE /api/projects/:id */
  async remove(id: string): Promise<string> {
    assertMockSource("portfolioService.remove");
    await simulateLatency();
    return id;
  },
};
