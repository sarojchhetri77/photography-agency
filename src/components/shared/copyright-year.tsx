import { cacheLife } from "next/cache";

/**
 * Reading the current time must be cached under Cache Components; the year
 * is recomputed at most daily.
 */
export async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
