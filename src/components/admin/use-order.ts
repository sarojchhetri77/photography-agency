"use client";

import { toast } from "sonner";

/** Move an item one place up or down a list the site shows in `order`, by swapping places with its neighbour. */
export function useOrder<T extends { id: string; order: number }>(
  sorted: T[],
  update: (item: T, changes: { order: number }) => Promise<T>,
  upsert: (item: T) => void,
) {
  return async (item: T, by: -1 | 1) => {
    const other = sorted[sorted.findIndex((entry) => entry.id === item.id) + by];
    if (!other) return;
    try {
      const saved = await Promise.all([update(item, { order: other.order }), update(other, { order: item.order })]);
      saved.forEach(upsert);
      toast.success("Order saved");
    } catch {
      toast.error("The order couldn't be saved. Try again.");
    }
  };
}
