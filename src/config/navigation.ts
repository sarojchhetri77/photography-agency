export interface NavItem {
  label: string;
  href: string;
}

export const mainNav: NavItem[] = [
  { label: "Portfolio", href: "/portfolio" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Weddings", href: "/weddings" },
];

export const mainCta: NavItem = { label: "Start a project", href: "/contact" };

export const weddingNavLeft: NavItem[] = [
  { label: "Stories", href: "/weddings/portfolio" },
  { label: "Collections", href: "/weddings/packages" },
];

export const weddingNavRight: NavItem[] = [
  { label: "About us", href: "/weddings/about" },
  { label: "Enquire", href: "/weddings/enquire" },
];

export const adminNav = [
  { label: "Overview", href: "/admin", icon: "layout" },
  { label: "Portfolio", href: "/admin/portfolio", icon: "images" },
  { label: "Weddings", href: "/admin/weddings", icon: "heart" },
  { label: "Services", href: "/admin/services", icon: "briefcase" },
  { label: "Packages", href: "/admin/packages", icon: "package" },
  { label: "Enquiries", href: "/admin/enquiries", icon: "inbox" },
  { label: "Testimonials", href: "/admin/testimonials", icon: "quote" },
  { label: "Settings", href: "/admin/settings", icon: "settings" },
] as const;

export type AdminIconKey = (typeof adminNav)[number]["icon"];
