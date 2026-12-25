import type { PackageAddOn, Service, WeddingPackage } from "@/types/commerce";
import { asset } from "./media";

/** MOCK DATA: agency services and wedding collections. Prices are illustrative. */
export const mockServices: Service[] = [
  {
    id: "svc_editorial",
    slug: "editorial-fashion",
    name: "Editorial & fashion",
    summary: "Stories for magazines, designers and lookbooks.",
    description:
      "From treatment to final sequence: concept, casting, location scouting and a shoot run like a small film set. Suited to magazines, designers and seasonal lookbooks.",
    deliverables: ["Creative treatment", "Casting & location scouting", "Full-day shoot", "Retouched selects", "Print-ready files"],
    startingPrice: 3800,
    image: asset("svc_editorial_img", "Model framed in a doorway with dramatic side light", "dusk", "portrait"),
    categoryId: "cat_editorial",
    order: 1,
    active: true,
  },
  {
    id: "svc_portraiture",
    slug: "portraiture",
    name: "Portraiture",
    summary: "Individuals, founders, artists and families.",
    description:
      "An unhurried session in the studio or a place that means something to you. Most of the time is spent talking, which is why the photographs look like you.",
    deliverables: ["Pre-session call", "Two-hour session", "20 retouched portraits", "Private online gallery"],
    startingPrice: 650,
    image: asset("svc_portraiture_img", "Portrait of a man by a north-facing window", "stone", "portrait"),
    categoryId: "cat_portraiture",
    order: 2,
    active: true,
  },
  {
    id: "svc_brands",
    slug: "brand-campaigns",
    name: "Brand & campaign",
    summary: "Campaigns, product and lifestyle imagery.",
    description:
      "Campaign and content production for independent brands and their agencies. We can handle art direction, production and post, or slot into your team.",
    deliverables: ["Art direction", "Production management", "Campaign & product imagery", "Usage licensing", "Asset delivery for web & print"],
    startingPrice: 5200,
    image: asset("svc_brands_img", "Still life of a linen shirt on a wooden chair in hard sunlight", "ember", "portrait"),
    categoryId: "cat_brands",
    order: 3,
    active: true,
  },
  {
    id: "svc_events",
    slug: "events",
    name: "Events",
    summary: "Galas, launches and private dinners.",
    description:
      "Documentary coverage that stays out of the way. We plan with your producer, learn the run-of-show and deliver a same-week edit for press and socials.",
    deliverables: ["Run-of-show planning", "Up to 8 hours coverage", "Same-week edit", "Full gallery within 10 days"],
    startingPrice: 1900,
    image: asset("svc_events_img", "Guests at a candlelit table photographed from across the room", "noir", "portrait"),
    categoryId: "cat_events",
    order: 4,
    active: true,
  },
  {
    id: "svc_interiors",
    slug: "interiors-architecture",
    name: "Interiors & architecture",
    summary: "Hotels, studios, homes and public buildings.",
    description:
      "Architectural and interior photography timed to the light the space was designed for. Includes a recce, shot list and perspective-corrected finals.",
    deliverables: ["Site recce", "Shot list by light", "Perspective-corrected finals", "Twilight exteriors on request"],
    startingPrice: 2400,
    image: asset("svc_interiors_img", "Sunlit stairwell with a limewashed wall", "sage", "portrait"),
    categoryId: "cat_interiors",
    order: 5,
    active: true,
  },
];

export const mockPackages: WeddingPackage[] = [
  {
    id: "pkg_intimate",
    name: "Intimate",
    tagline: "For elopements and small weddings of up to 40 guests.",
    price: 3900,
    coverage: "6 hours",
    photographers: 1,
    includes: [
      "Planning call and timeline help",
      "6 hours of coverage",
      "400+ edited photographs",
      "Private online gallery",
      "Print release",
    ],
    highlighted: false,
    order: 1,
    active: true,
  },
  {
    id: "pkg_classic",
    name: "Classic",
    tagline: "Our most-booked collection, from the morning to the first dance.",
    price: 6800,
    coverage: "10 hours",
    photographers: 2,
    includes: [
      "Everything in Intimate",
      "10 hours with two photographers",
      "Pre-wedding session",
      "800+ edited photographs",
      "Sneak peek within 72 hours",
    ],
    highlighted: true,
    order: 2,
    active: true,
  },
  {
    id: "pkg_heirloom",
    name: "Heirloom",
    tagline: "Multi-day celebrations, photographed and filmed.",
    price: 11800,
    coverage: "Two days",
    photographers: 2,
    includes: [
      "Everything in Classic",
      "Two days of coverage (welcome, wedding, brunch)",
      "Wedding film (8–12 minutes)",
      "Hand-bound fine-art album",
      "Travel within Europe included",
    ],
    highlighted: false,
    order: 3,
    active: true,
  },
];

export const mockAddOns: PackageAddOn[] = [
  { id: "add_prewed", name: "Pre-wedding session", description: "Two hours anywhere you love, any time before the wedding.", price: 750 },
  { id: "add_film", name: "Wedding film", description: "A short documentary film edited to licensed music.", price: 2600 },
  { id: "add_album", name: "Fine-art album", description: "Hand-bound in linen or leather, 40 spreads.", price: 1200 },
  { id: "add_hour", name: "Additional hour", description: "Extra coverage, booked in advance or on the day.", price: 350 },
  { id: "add_rehearsal", name: "Rehearsal dinner", description: "Up to three hours of documentary coverage the evening before.", price: 900 },
];
