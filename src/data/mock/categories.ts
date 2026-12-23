import type { Category } from "@/types/portfolio";
import { asset } from "./media";

/** MOCK DATA: agency portfolio categories. */
export const mockCategories: Category[] = [
  {
    id: "cat_editorial",
    slug: "editorial",
    name: "Editorial",
    summary: "Fashion and magazine stories with a narrative spine.",
    description:
      "Stories for magazines, designers and publishers, cast and lit like a film set. We arrive with a treatment and leave with a sequence, not a pile of frames.",
    coverImage: asset("cat_editorial_cover", "Model in a pale linen suit walking along a windswept dune at dusk", "dusk", "portrait"),
    order: 1,
  },
  {
    id: "cat_portraiture",
    slug: "portraiture",
    name: "Portraiture",
    summary: "People, unhurried. Founders, artists, families.",
    description:
      "Portraits made slowly, in a studio or wherever the person makes sense. We spend more of the session talking than shooting, and it shows.",
    coverImage: asset("cat_portraiture_cover", "Close portrait of an older ceramicist, window light falling across her face", "stone", "portrait"),
    order: 2,
  },
  {
    id: "cat_brands",
    slug: "brands",
    name: "Brands",
    summary: "Campaigns and product stories for independent labels.",
    description:
      "Campaign, product and lifestyle imagery for brands that care how they are seen. Art direction, casting and production handled in-house or alongside your agency.",
    coverImage: asset("cat_brands_cover", "Amber glass bottles on travertine with a hard late-afternoon shadow", "ember", "portrait"),
    order: 3,
  },
  {
    id: "cat_events",
    slug: "events",
    name: "Events",
    summary: "Galas, launches and suppers, documented without intrusion.",
    description:
      "Launches, dinners, galas and private celebrations photographed as reportage: the room, the light, the people, and the moments between the programme.",
    coverImage: asset("cat_events_cover", "Long candlelit dinner table in a dim conservatory, guests mid-conversation", "noir", "portrait"),
    order: 4,
  },
  {
    id: "cat_interiors",
    slug: "interiors",
    name: "Interiors",
    summary: "Architecture, hospitality and the rooms people live in.",
    description:
      "Architecture and interiors for studios, hotels and homeowners. We wait for the light the architect designed for, and photograph rooms as places, not catalogues.",
    coverImage: asset("cat_interiors_cover", "Limewashed hotel corridor with an arched window and long morning shadows", "sage", "portrait"),
    order: 5,
  },
  {
    id: "cat_weddings",
    slug: "weddings",
    name: "Weddings",
    summary: "Our wedding work has a home of its own.",
    description: "Wedding stories, pre-wedding sessions and films live on Vesper Weddings.",
    coverImage: asset("cat_weddings_cover", "Couple walking away through an olive grove, the veil caught by the wind", "gold", "portrait"),
    order: 6,
    externalHref: "/weddings",
  },
];
