import type { SiteSettings } from "@/types/engagement";
import type { MediaAsset } from "@/types/media";
import { gallery } from "./media";

/**
 * MOCK DATA: placeholder contact details. The .example domain and 555 number
 * are reserved for documentation and reach nobody.
 */
export const mockSettings: SiteSettings = {
  agencyName: "Saki Creatives",
  weddingName: "Saki Weddings",
  tagline: "Photographs with the weight of a film still.",
  contactEmail: "studio@sakicreatives.example",
  phone: "+351 555 014 229",
  studioAddress: "Rua das Flores 28, 2nd floor",
  city: "Lisbon",
  location: { latitude: 38.7223, longitude: -9.1393, timeZone: "Europe/Lisbon" },
  instagramHandle: "@sakicreatives",
  instagramUrl: "https://www.instagram.com/",
  responseTime: "within two working days",
  seoTitle: "Saki Creatives, photography studio",
  seoDescription:
    "Editorial, portrait, brand, event and interior photography from a studio in Lisbon, working worldwide.",
  acceptingBookings: true,
  bookingYear: 2027,
};

/** Recent posts shown in the homepage Instagram strip. */
export const mockInstagramPosts: MediaAsset[] = gallery("ig", "stone", [
  ["Behind the scenes: lighting a dune at dusk", "square", "dusk"],
  ["Contact sheet on a light table", "portrait", "linen"],
  ["Studio window with prints drying on a line", "square"],
  ["Portrait outtake, subject laughing", "portrait", "ember"],
  ["Location scout in an empty chapel", "square", "noir"],
  ["Lens and notebook on a café table", "portrait", "ember"],
  ["Wedding detail: rings on a linen napkin", "square", "gold"],
  ["Night drive back from a shoot", "portrait", "sea"],
  ["Grease-pencil selects on a contact sheet", "portrait", "linen"],
  ["Assistant holding a reflector on a rooftop", "square", "dusk"],
  ["Morning light across a hotel corridor", "portrait", "sage"],
  ["Film canisters lined up on a windowsill", "square"],
]);
