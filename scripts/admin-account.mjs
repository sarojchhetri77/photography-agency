/**
 * Sets the admin's email and password: `npm run admin:account`.
 * Writes a hash of the password, never the password, to .env.local (ignored by git).
 * Run it on each machine that serves the site, then restart the site.
 */
import { randomBytes, scryptSync } from "node:crypto";
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

const FILE = ".env.local";
const COST = { N: 2 ** 15, r: 8, p: 3 };

if (!process.stdin.isTTY) {
  console.error("Run this in a terminal, so the password can be typed without being shown.");
  process.exit(1);
}

let hidden = false;
const output = new Writable({
  write(chunk, _, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const terminal = createInterface({ input: process.stdin, output, terminal: true });
terminal.on("SIGINT", () => {
  process.stdout.write("\nNothing was changed.\n");
  process.exit(1);
});

async function askHidden(question) {
  process.stdout.write(question);
  hidden = true;
  const answer = await terminal.question("");
  hidden = false;
  process.stdout.write("\n");
  return answer;
}

let email = "";
while (!/^[^\s@"'#$\\]+@[^\s@"'#$\\]+\.[^\s@"'#$\\]+$/.test(email)) {
  email = (await terminal.question("Email to sign in with: ")).trim().toLowerCase();
}

let password = "";
for (;;) {
  password = await askHidden("Password, 12 characters or more (it won't show as you type): ");
  if (password.length < 12 || password.length > 200) console.log("Use between 12 and 200 characters. A few unrelated words work well.");
  else if ((await askHidden("The same password again: ")) !== password) console.log("Those two didn't match. Start again.");
  else break;
}
terminal.close();

const salt = randomBytes(16);
const hash = scryptSync(password.normalize("NFKC"), salt, 32, { ...COST, maxmem: 128 * 1024 * 1024 });
const values = {
  ADMIN_EMAIL: email,
  ADMIN_PASSWORD_HASH: ["scrypt", COST.N, COST.r, COST.p, salt.toString("base64url"), hash.toString("base64url")].join(":"),
  ADMIN_SESSION_SECRET: randomBytes(32).toString("base64url"),
};

// Anything else already in the file stays as it is.
const kept = existsSync(FILE)
  ? readFileSync(FILE, "utf8")
      .split("\n")
      .filter((line) => !/^\s*ADMIN_(EMAIL|PASSWORD_HASH|SESSION_SECRET)\s*=/.test(line))
      .join("\n")
      .trimEnd()
  : "";
const added = Object.entries(values).map(([key, value]) => `${key}=${value}`);
writeFileSync(FILE, `${[kept, ...added].filter(Boolean).join("\n")}\n`, { mode: 0o600 });
chmodSync(FILE, 0o600);
console.log(`Saved to ${FILE}. Restart the site, then sign in at /admin/login.`);
