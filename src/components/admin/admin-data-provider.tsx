"use client";

import { createContext, useCallback, useContext, useMemo, useReducer, useSyncExternalStore } from "react";
import { demoSubmissions } from "@/features/enquiries/demo-submissions";
import type { PackageAddOn, Service, WeddingPackage } from "@/types/commerce";
import type { Enquiry, SiteSettings, Testimonial } from "@/types/engagement";
import type { Category, PortfolioProject } from "@/types/portfolio";
import type { Wedding } from "@/types/wedding";

/**
 * DEMO STATE. The admin keeps every collection in memory for the current tab:
 * changes survive navigation between admin pages and are lost on refresh.
 * BACKEND: replace with per-page server reads + service mutations
 * (see docs/BACKEND_INTEGRATION.md). Components use the hooks below and won't change.
 */

export interface AdminCollections {
  projects: PortfolioProject[];
  categories: Category[];
  weddings: Wedding[];
  services: Service[];
  packages: WeddingPackage[];
  addOns: PackageAddOn[];
  enquiries: Enquiry[];
  testimonials: Testimonial[];
}

export type CollectionKey = keyof AdminCollections;
type Item<K extends CollectionKey> = AdminCollections[K][number];

interface AdminState extends AdminCollections {
  settings: SiteSettings;
}

type Action =
  | {
      [K in CollectionKey]:
        | { type: "upsert"; key: K; item: Item<K> }
        | { type: "remove"; key: K; id: string }
        | { type: "replace"; key: K; items: AdminCollections[K] };
    }[CollectionKey]
  | { type: "settings"; settings: SiteSettings };

function reducer(state: AdminState, action: Action): AdminState {
  switch (action.type) {
    case "upsert": {
      const list = state[action.key] as Array<{ id: string }>;
      const exists = list.some((entry) => entry.id === action.item.id);
      const next = exists ? list.map((entry) => (entry.id === action.item.id ? action.item : entry)) : [action.item, ...list];
      return { ...state, [action.key]: next };
    }
    case "remove": {
      const list = state[action.key] as Array<{ id: string }>;
      return { ...state, [action.key]: list.filter((entry) => entry.id !== action.id) };
    }
    case "replace":
      return { ...state, [action.key]: action.items };
    case "settings":
      return { ...state, settings: action.settings };
  }
}

interface AdminContextValue {
  state: AdminState;
  dispatch: React.Dispatch<Action>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminDataProvider({ initial, children }: { initial: AdminState; children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

function useAdminContext(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("Admin hooks must be used inside AdminDataProvider");
  return ctx;
}

/** Read and update one collection held in demo state. */
export function useCollection<K extends CollectionKey>(key: K) {
  const { state, dispatch } = useAdminContext();
  const upsert = useCallback((item: Item<K>) => dispatch({ type: "upsert", key, item } as Action), [dispatch, key]);
  const remove = useCallback((id: string) => dispatch({ type: "remove", key, id } as Action), [dispatch, key]);
  const replace = useCallback((items: AdminCollections[K]) => dispatch({ type: "replace", key, items } as Action), [dispatch, key]);
  return { items: state[key], upsert, remove, replace };
}

/**
 * The inbox: the sample enquiries plus any sent from the public forms in this
 * browser. Once one of those is changed here, the changed copy wins.
 */
export function useEnquiries() {
  const { items, upsert, remove: removeItem } = useCollection("enquiries");
  const sent = useSyncExternalStore(demoSubmissions.subscribe, demoSubmissions.getSnapshot, demoSubmissions.getServerSnapshot);
  const enquiries = useMemo(() => {
    const known = new Set(items.map((entry) => entry.id));
    return [...sent.filter((entry) => !known.has(entry.id)), ...items].toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [items, sent]);
  const remove = useCallback(
    (id: string) => {
      demoSubmissions.remove(id);
      removeItem(id);
    },
    [removeItem],
  );
  return { enquiries, upsert, remove };
}

export function useAdminSettings() {
  const { state, dispatch } = useAdminContext();
  const save = useCallback((settings: SiteSettings) => dispatch({ type: "settings", settings }), [dispatch]);
  return { settings: state.settings, save };
}
