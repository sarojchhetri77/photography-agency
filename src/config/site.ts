/**
 * Static site identity. Brand names and contact details are placeholders:
 * replace them before launch. Values editable by the studio at runtime
 * (contact email, phone, Instagram…) live in SiteSettings (settingsService).
 */
export const siteConfig = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en-GB",
  currency: "EUR",

  /**
   * Frontend-only phase: forms and admin changes are simulated. When true the UI
   * says so explicitly (form success copy, admin banner, footer note).
   * BACKEND: set to false once enquiries and admin writes reach a real API.
   */
  demoMode: true,

  agency: {
    name: "Atelier Vesper",
    shortName: "Vesper",
    description:
      "Atelier Vesper is a photography studio for editorial, portrait, brand and interior work, with photographs made to carry the weight of a film still.",
  },

  wedding: {
    name: "Vesper Weddings",
    basePath: "/weddings",
    description:
      "Vesper Weddings photographs weddings and pre-wedding stories across Europe and beyond, quietly, honestly and with a filmmaker's eye.",
  },

  admin: {
    name: "Vesper Studio Admin",
  },
} as const;

export type SiteKey = "main" | "wedding" | "admin";
