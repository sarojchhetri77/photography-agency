import { siteConfig } from "@/config/site";

const dateLong = new Intl.DateTimeFormat(siteConfig.locale, {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const dateMonthYear = new Intl.DateTimeFormat(siteConfig.locale, {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const dateShort = new Intl.DateTimeFormat(siteConfig.locale, {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const currency = new Intl.NumberFormat(siteConfig.locale, {
  style: "currency",
  currency: siteConfig.currency,
  maximumFractionDigits: 0,
});

const number = new Intl.NumberFormat(siteConfig.locale);

/** Dates are stored as ISO strings and formatted in UTC so server and client agree. */
export function formatDate(iso: string, style: "long" | "short" | "month" = "long"): string {
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(date.getTime())) return "";
  if (style === "short") return dateShort.format(date);
  if (style === "month") return dateMonthYear.format(date);
  return dateLong.format(date);
}

export function formatPrice(amount: number): string {
  return currency.format(amount);
}

export function formatNumber(value: number): string {
  return number.format(value);
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function coupleNames(wedding: { partnerOne: string; partnerTwo: string }): string {
  return `${wedding.partnerOne} & ${wedding.partnerTwo}`;
}
