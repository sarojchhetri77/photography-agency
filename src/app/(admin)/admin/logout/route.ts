import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_PATH } from "@/features/auth/token";

/** A plain form posts here, so signing out is a full page load and leaves nothing of the admin in memory. */
export async function POST() {
  (await cookies()).delete({ name: SESSION_COOKIE, path: SESSION_PATH });
  return new Response(null, { status: 303, headers: { Location: "/admin/login" } });
}
