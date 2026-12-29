import { drizzle } from "drizzle-orm/mysql2";
import { createPool, type Pool } from "mysql2/promise";
import * as schema from "./schema";

/** Either DATABASE_URL, or the four values a hosting panel shows (no need to encode symbols in the password). */
function target() {
  const e = process.env, uri = e.DATABASE_URL, host = uri ? new URL(uri).hostname : e.DB_HOST || "localhost";
  return {
    ...(uri ? { uri } : { host, port: Number(e.DB_PORT || 3306), user: e.DB_USER, password: e.DB_PASSWORD, database: e.DB_NAME }),
    // MySQL 8 sends its public key for the login. Safe on the same machine; across a network use DB_SSL=on instead.
    allowPublicKeyRetrieval: ["localhost", "127.0.0.1", "[::1]", "::1"].includes(host),
    ...(e.DB_SSL === "on" ? { ssl: {} } : {}),
  };
}

const g = globalThis as unknown as { pool?: Pool };
export const pool = (g.pool ??= createPool({ ...target(), charset: "utf8mb4", timezone: "Z", connectionLimit: Number(process.env.DB_POOL ?? 8), enableKeepAlive: true }));
export const db = drizzle(pool, { schema, mode: "default" });
export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** MySQL may stop one of two clashing transactions and expects the app to run it again. Nothing was saved, so that is safe. */
const CLASH = ["ER_LOCK_DEADLOCK", "ER_SP_DOES_NOT_EXIST"];
export async function transact<T>(work: (tx: Tx) => Promise<T>): Promise<T> {
  for (let tries = 1; ; tries++) {
    try { return await db.transaction(work); } catch (e) {
      const code = (e as { code?: string; cause?: { code?: string } }).cause?.code ?? (e as { code?: string }).code ?? "";
      if (tries >= 4 || !CLASH.includes(code)) throw e;
      await new Promise((r) => setTimeout(r, 40 * tries * (1 + Math.random())));
    }
  }
}
