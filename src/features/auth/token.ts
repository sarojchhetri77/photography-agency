import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * The admin session: a signed expiry date in an HttpOnly cookie, so no database is needed.
 * Server only. Shared by the proxy, the session helpers and the login action.
 */
export const SESSION_COOKIE = "saki_admin";
export const SESSION_PATH = "/admin";
export const SESSION_SECONDS = 7 * 24 * 60 * 60;

/** The account written by `npm run admin:account`, or null when none has been set up. */
export function adminAccount() {
  const email = process.env.ADMIN_EMAIL;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!email || !passwordHash || !secret || secret.length < 32) return null;
  return { email, passwordHash, secret };
}

type Account = NonNullable<ReturnType<typeof adminAccount>>;

// The password hash is part of the key, so changing the password signs every browser out.
const sign = (body: string, { secret, passwordHash }: Account) => createHmac("sha256", `${secret}.${passwordHash}`).update(body).digest();

export function createToken(account: Account, now = Date.now()) {
  const body = `${now + SESSION_SECONDS * 1000}.${randomBytes(12).toString("base64url")}`;
  return `${body}.${sign(body, account).toString("base64url")}`;
}

export function isValidToken(token: string | undefined, now = Date.now()) {
  const account = adminAccount();
  if (!account || !token) return false;
  const [expires, nonce, signature, ...rest] = token.split(".");
  if (!expires || !nonce || !signature || rest.length) return false;
  const given = Buffer.from(signature, "base64url");
  const expected = sign(`${expires}.${nonce}`, account);
  return given.length === expected.length && timingSafeEqual(given, expected) && Number(expires) > now;
}
