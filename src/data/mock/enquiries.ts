import type { Enquiry, EnquiryStatus } from "@/types/engagement";

/** MOCK DATA: fictional enquiries for the admin inbox. Emails use the reserved .example domain. */

const people = [
  ["Marta Silva", "Editorial & fashion", "Lisbon"],
  ["Oliver Grant", "Brand & campaign", "London"],
  ["Sofia Duarte", "Portraiture", "Porto"],
  ["Lucas Moreau", "Events", "Paris"],
  ["Hana Okafor", "Interiors & architecture", "Madrid"],
  ["Daniel Reyes", "Brand & campaign", "Barcelona"],
  ["Elif Kaya", "Portraiture", "Lisbon"],
  ["Tomás Ferreira", "Events", "Sintra"],
  ["Ines Navarro", "Editorial & fashion", "Milan"],
  ["Ben Carter", "Interiors & architecture", "Tavira"],
  ["Yara Haddad", "Portraiture", "Lisbon"],
  ["Felix Braun", "Brand & campaign", "Berlin"],
  ["Clara Ruiz", "Events", "Seville"],
  ["Noah Becker", "Editorial & fashion", "Comporta"],
] as const;

const couples = [
  ["Isabel Costa", "Rui Mendes", "Sintra, Portugal", "Quinta da Serra", 120, "€6,000–€9,000"],
  ["Anna Lindqvist", "Marco Bellini", "Lake Como, Italy", "Villa sul Lago", 80, "€9,000–€12,000"],
  ["Aisha Rahman", "Daniel Shaw", "Udaipur, India", "To be confirmed", 350, "€12,000+"],
  ["Chloé Martin", "Javier Ortiz", "Provence, France", "Domaine des Pins", 60, "€6,000–€9,000"],
  ["Grace Mensah", "Liam O'Neill", "Scottish Highlands", "Loch House", 90, "€6,000–€9,000"],
  ["Mei Tanaka", "Samuel Park", "Douro Valley, Portugal", "Quinta do Rio", 40, "€3,000–€6,000"],
  ["Lena Fischer", "Tom Walsh", "Mallorca, Spain", "Finca Es Pla", 100, "€9,000–€12,000"],
  ["Sara Haddad", "Karim Aziz", "Marrakech, Morocco", "Riad Zitoun", 150, "€9,000–€12,000"],
  ["Emma Dubois", "Noah Klein", "Lisbon, Portugal", "To be confirmed", 70, "€3,000–€6,000"],
  ["Julia Rossi", "Ethan Cole", "Tuscany, Italy", "Borgo Antico", 110, "€6,000–€9,000"],
  ["Nadia Petrova", "Alex Romero", "Comporta, Portugal", "Beach ceremony", 50, "€3,000–€6,000"],
  ["Hannah Weber", "Kwame Asante", "Cotswolds, UK", "Manor Barn", 130, "€6,000–€9,000"],
] as const;

const statuses: EnquiryStatus[] = ["new", "new", "contacted", "booked", "new", "contacted", "archived"];

function emailFor(name: string): string {
  return `${name.toLowerCase().normalize("NFKD").replace(/[^a-z ]/g, "").replace(/ /g, ".")}@mail.example`;
}

function isoDaysAgo(days: number): string {
  const base = Date.UTC(2026, 11, 22, 10, 30);
  return new Date(base - days * 86_400_000).toISOString();
}

const general: Enquiry[] = people.map(([name, service, location], i) => ({
  id: `enq_g_${String(i + 1).padStart(2, "0")}`,
  kind: "general",
  name,
  email: emailFor(name),
  phone: i % 3 === 0 ? undefined : `+351 555 0${(10 + i).toString()}0 ${(100 + i * 7).toString()}`,
  service,
  eventDate: i % 2 === 0 ? `2027-0${(i % 8) + 1}-1${i % 9}` : undefined,
  location,
  message:
    i % 2 === 0
      ? `We're planning ${/^[aeiou]/i.test(service) ? "an" : "a"} ${service.toLowerCase()} project in ${location} and love the restraint in your work. Could you share availability and an outline of costs?`
      : `Looking for a photographer for an upcoming ${service.toLowerCase()} brief. Happy to send a deck. Is a call next week possible?`,
  status: statuses[i % statuses.length]!,
  createdAt: isoDaysAgo(i * 3 + 1),
  source: "seed",
}));

const weddings: Enquiry[] = couples.map(([name, partnerName, location, venue, guestCount, budget], i) => ({
  id: `enq_w_${String(i + 1).padStart(2, "0")}`,
  kind: "wedding",
  name,
  partnerName,
  email: emailFor(name),
  phone: `+44 555 01${(20 + i).toString()} ${(300 + i * 11).toString()}`,
  weddingDate: `2027-${String((i % 9) + 4).padStart(2, "0")}-${String((i * 3) % 27 + 1).padStart(2, "0")}`,
  venue,
  location,
  guestCount,
  services: i % 3 === 0 ? ["Wedding photography", "Wedding film"] : i % 3 === 1 ? ["Wedding photography", "Pre-wedding session"] : ["Wedding photography"],
  budget,
  message:
    "We found you through a friend's wedding and fell for the way you photograph families. We'd love to hear about availability for our date.",
  status: statuses[(i + 2) % statuses.length]!,
  createdAt: isoDaysAgo(i * 4 + 2),
  source: "seed",
}));

export const mockEnquiries: Enquiry[] = [...general, ...weddings].sort((a, b) =>
  b.createdAt.localeCompare(a.createdAt),
);
