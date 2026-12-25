"use client";

import { useSyncExternalStore } from "react";
import { sunTimes } from "@/lib/sun";
import { cn } from "@/lib/utils";

interface SunsetTodayProps {
  city: string;
  location: { latitude: number; longitude: number; timeZone: string };
  className?: string;
}

const never = () => () => {};
const HOUR = 3_600_000;

/**
 * Today's real sunset at the studio, and when the crew would be in place for
 * it. The date is the visitor's, so it's read in the browser; until then the
 * line holds its space.
 */
export function SunsetToday({ city, location, className }: SunsetTodayProps) {
  const times = useSyncExternalStore(
    never,
    () => {
      const now = new Date();
      const sun = sunTimes(now, location.latitude, location.longitude);
      if (!sun) return "";
      const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: location.timeZone });
      return `${clock.format(sun.set)} ${clock.format(new Date(sun.set.getTime() - HOUR))}`;
    },
    () => null,
  );
  if (times === "") return null;
  const [sunset, ready] = (times ?? "00:00 00:00").split(" ");

  return (
    <p className={cn("tabular-nums", times === null && "invisible", className)}>
      Today the sun sets over {city} at {sunset}. We&rsquo;d be in place by {ready}.
    </p>
  );
}
