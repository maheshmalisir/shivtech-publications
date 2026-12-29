/** npm run admin:create -- you@example.com "Your Name"   (reads ADMIN_PASSWORD, or makes one and prints it) */
import { randomBytes } from "node:crypto";
import { pool } from "../src/db";
import { saveAdmin } from "../src/db/setup";

async function main() {
  const [email, name = "Admin"] = process.argv.slice(2);
  if (!email?.includes("@")) throw new Error('Usage: npm run admin:create -- you@example.com "Your Name"');
  const given = process.env.ADMIN_PASSWORD, password = given ?? randomBytes(12).toString("base64url");
  await saveAdmin(email, name, password);
  console.log(`Admin ready: ${email}${given ? "" : `\nPassword: ${password}`}`);
}
main().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => pool.end());
