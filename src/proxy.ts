import { type NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, isValidToken } from "@/features/auth/token";

/** Nothing under /admin is served without a session, except the login page itself. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const signedIn = isValidToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname === "/admin/login") {
    // A login already on its way (POST) is left alone, for example from a second tab.
    return signedIn && request.method === "GET" ? NextResponse.redirect(new URL("/admin", request.url)) : NextResponse.next();
  }
  if (signedIn) return NextResponse.next();

  const login = new URL("/admin/login", request.url);
  if (pathname !== "/admin" && request.method === "GET") login.searchParams.set("next", pathname);
  // 303: whatever was asked for, the browser follows with a plain GET.
  return NextResponse.redirect(login, 303);
}

export const config = { matcher: ["/admin/:path*"] };
