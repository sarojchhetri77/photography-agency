import { createHash, scrypt, timingSafeEqual } from "node:crypto";

/** Compares two strings in the same time whatever they contain. */
export function sameText(a: string, b: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

/** Checks a password against the `scrypt:N:r:p:salt:hash` line that scripts/admin-account.mjs writes. */
export function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [kind, N, r, p, salt, hash] = stored.split(":");
  const expected = Buffer.from(hash ?? "", "base64url");
  if (kind !== "scrypt" || !salt || expected.length < 32) return Promise.resolve(false);
  return new Promise((resolve, reject) => {
    const options = { N: Number(N), r: Number(r), p: Number(p), maxmem: 128 * 1024 * 1024 };
    scrypt(password.normalize("NFKC"), Buffer.from(salt, "base64url"), expected.length, options, (error, derived) =>
      error ? reject(error) : resolve(timingSafeEqual(derived, expected)),
    );
  });
}
