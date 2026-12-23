import type { Testimonial } from "@/types/engagement";

/**
 * MOCK DATA: sample quotes written to build the layout. They are not reviews
 * from real clients. Replace them with real testimonials, used with permission.
 */
export const mockTestimonials: Testimonial[] = [
  {
    id: "tst_ag_01",
    quote:
      "They arrived with a treatment that understood the collection better than our own deck did, and left with a story we built the whole season around.",
    author: "Sample client",
    context: "Creative director, fashion label",
    scope: "agency",
    published: true,
    createdAt: "2026-05-20T09:00:00Z",
  },
  {
    id: "tst_ag_02",
    quote:
      "Guests barely noticed a camera all night, yet every important moment was there in the gallery the next week.",
    author: "Sample client",
    context: "Events director, arts foundation",
    scope: "agency",
    published: true,
    createdAt: "2026-01-10T09:00:00Z",
  },
  {
    id: "tst_ag_03",
    quote: "Our rooms finally look the way they feel. Bookings for the courtyard suite doubled within a month.",
    author: "Sample client",
    context: "Owner, boutique hotel",
    scope: "agency",
    published: true,
    createdAt: "2026-03-01T09:00:00Z",
  },
  {
    id: "tst_ag_04",
    quote: "The calmest shoot day we've had. Patient, prepared and very funny.",
    author: "Sample client",
    context: "Founder, coffee roastery",
    scope: "agency",
    published: false,
    createdAt: "2025-08-01T09:00:00Z",
  },
  {
    id: "tst_wd_01",
    quote:
      "We were nervous about being photographed. Within an hour we'd forgotten they were there, and the photographs feel exactly like the day felt.",
    author: "Sample couple",
    context: "Married in Sintra",
    scope: "wedding",
    published: true,
    createdAt: "2026-07-15T09:00:00Z",
  },
  {
    id: "tst_wd_02",
    quote:
      "Our grandparents cried looking through the album. So did we. There are moments in there we didn't know had happened.",
    author: "Sample couple",
    context: "Married on Lake Como",
    scope: "wedding",
    published: true,
    createdAt: "2026-06-28T09:00:00Z",
  },
  {
    id: "tst_wd_03",
    quote: "Four hundred guests, three days, and they never missed a ceremony or a cousin.",
    author: "Sample couple",
    context: "Married in Udaipur",
    scope: "wedding",
    published: true,
    createdAt: "2026-03-20T09:00:00Z",
  },
  {
    id: "tst_wd_04",
    quote: "It rained all day and the photographs are the most beautiful things we own.",
    author: "Sample couple",
    context: "Married in the Highlands",
    scope: "wedding",
    published: true,
    createdAt: "2025-11-02T09:00:00Z",
  },
];
