import { assertMockSource } from "@/config/data-source";
import { mockTestimonials } from "@/data/mock/testimonials";
import { createId, nowIso, simulateLatency } from "@/lib/simulate";
import type { Testimonial, TestimonialInput, TestimonialScope } from "@/types/engagement";

export const testimonialService = {
  /** BACKEND: GET /api/testimonials?scope=&published= */
  async getAll(options: { scope?: TestimonialScope; includeUnpublished?: boolean } = {}): Promise<Testimonial[]> {
    assertMockSource("testimonialService.getAll");
    return mockTestimonials
      .filter((t) => (!options.scope || t.scope === options.scope) && (options.includeUnpublished || t.published))
      .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  /** BACKEND: POST /api/testimonials */
  async create(input: TestimonialInput): Promise<Testimonial> {
    assertMockSource("testimonialService.create");
    await simulateLatency();
    return { ...input, id: createId("tst"), createdAt: nowIso() };
  },

  /** BACKEND: PATCH /api/testimonials/:id */
  async update(testimonial: Testimonial, changes: Partial<TestimonialInput>): Promise<Testimonial> {
    assertMockSource("testimonialService.update");
    await simulateLatency(250, 450);
    return { ...testimonial, ...changes };
  },

  /** BACKEND: DELETE /api/testimonials/:id */
  async remove(id: string): Promise<string> {
    assertMockSource("testimonialService.remove");
    await simulateLatency();
    return id;
  },
};
