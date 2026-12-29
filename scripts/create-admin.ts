/** npm run admin:create -- you@example.com "Your Name"   (reads ADMIN_PASSWORD, or makes one and prints it) */
import { randomBytes } from "node:crypto";
import { db, pool } from "../src/db";
import { users } from "../src/db/schema";
import { hashPassword } from "../src/lib/password";

async function main() {
  const [email, name = "Admin"] = process.argv.slice(2);
  if (!email?.includes("@")) throw new Error('Usage: npm run admin:create -- you@example.com "Your Name"');
  const given = process.env.ADMIN_PASSWORD;
  if (given && given.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters.");
  const password = given ?? randomBytes(12).toString("base64url");
  const passwordHash = await hashPassword(password);
  await db.insert(users).values({ email: email.toLowerCase(), name, passwordHash, role: "admin" })
    .onConflictDoUpdate({ target: users.email, set: { passwordHash, role: "admin" } });
  console.log(`Admin ready: ${email}${given ? "" : `\nPassword: ${password}`}`);
}
main().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => pool.end());
