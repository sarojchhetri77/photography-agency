"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { adminNav } from "@/config/navigation";
import { clearAttempts, takeAttempt } from "./attempts";
import { sameText, verifyPassword } from "./password";
import { SESSION_COOKIE, SESSION_PATH, SESSION_SECONDS, adminAccount, createToken } from "./token";

export interface LoginState {
  email: string;
  errors?: { email?: string; password?: string };
  message?: string;
}

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(200).pipe(z.email("Enter an email address like name@example.com")),
  password: z.string().min(1, "Enter your password").max(200, "That password is too long"),
});

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").slice(0, 200);
  const parsed = loginSchema.safeParse({ email, password: form.get("password") ?? "" });
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return { email, errors: { email: fieldErrors.email?.[0], password: fieldErrors.password?.[0] } };
  }

  const account = adminAccount();
  if (!account) return { email, message: "No admin account has been set up on this server yet." };

  // The last address is the one our own web server added; anything before it can be made up.
  const address = (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() || "direct";
  if (!takeAttempt(address)) return { email, message: "Too many tries. Wait 15 minutes, then try again." };

  // Both are always checked, so the time taken doesn't reveal which one was wrong.
  const rightPassword = await verifyPassword(parsed.data.password, account.passwordHash);
  const rightEmail = sameText(parsed.data.email, account.email.toLowerCase());
  if (!rightPassword || !rightEmail) return { email, message: "That email and password don't match. Check both and try again." };

  clearAttempts(address);
  (await cookies()).set(SESSION_COOKIE, createToken(account), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: SESSION_PATH,
    maxAge: SESSION_SECONDS,
  });

  // Only ever back to one of our own admin pages.
  redirect(adminNav.find((item) => item.href === form.get("next"))?.href ?? "/admin");
}
