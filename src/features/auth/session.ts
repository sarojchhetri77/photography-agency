import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, isValidToken } from "./token";

/**
 * Sends anyone who isn't signed in to the login page. The proxy already guards /admin;
 * this is the check that counts, next to the data. Call it before every admin read, and
 * in every admin Server Action once changes are saved on the server.
 */
export async function requireAdmin() {
  if (!isValidToken((await cookies()).get(SESSION_COOKIE)?.value)) redirect("/admin/login");
}
