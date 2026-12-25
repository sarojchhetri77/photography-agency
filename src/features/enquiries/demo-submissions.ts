import type { Enquiry } from "@/types/engagement";

/**
 * DEMO ONLY: public form submissions are copied into this browser's
 * localStorage so the admin inbox can show them. This is a stand-in for a
 * database and is never sent anywhere.
 * BACKEND: delete this module when enquiries are stored server-side.
 */

const KEY = "saki.demo.enquiries.v1";
const EVENT = "saki:demo-enquiries";
const EMPTY: Enquiry[] = [];

let cache: { raw: string | null; value: Enquiry[] } = { raw: null, value: EMPTY };

function read(): Enquiry[] {
  if (typeof window === "undefined") return EMPTY;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cache.raw) return cache.value;
  let value: Enquiry[] = EMPTY;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    value = Array.isArray(parsed) ? (parsed as Enquiry[]) : EMPTY;
  } catch {
    value = EMPTY;
  }
  cache = { raw, value };
  return value;
}

function write(list: Enquiry[]): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // Storage full or blocked (private mode): the demo inbox just won't show it.
  }
  window.dispatchEvent(new Event(EVENT));
}

export const demoSubmissions = {
  getSnapshot: read,
  getServerSnapshot: (): Enquiry[] => EMPTY,
  subscribe(callback: () => void): () => void {
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY) callback();
    };
    window.addEventListener(EVENT, callback);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVENT, callback);
      window.removeEventListener("storage", onStorage);
    };
  },
  add(enquiry: Enquiry): void {
    if (typeof window === "undefined") return;
    write([enquiry, ...read()]);
  },
  remove(id: string): void {
    if (typeof window === "undefined") return;
    write(read().filter((entry) => entry.id !== id));
  },
  clear(): void {
    if (typeof window === "undefined") return;
    write([]);
  },
};
