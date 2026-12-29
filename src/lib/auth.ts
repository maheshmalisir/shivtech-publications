import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { rateLimits, sessions, users, type User } from "@/db/schema";

const COOKIE = "st_session";
const DAYS = 30;
export const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export async function startSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + DAYS * 864e5);
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  await db.insert(sessions).values({ id: sha(token), userId, expiresAt });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: (process.env.SITE_URL ?? "").startsWith("https"), path: "/", expires: expiresAt,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.id, sha(token)));
  jar.delete(COOKIE);
}

export type SafeUser = Omit<User, "passwordHash">;
export const currentUser = cache(async (): Promise<SafeUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await db.select({ user: users }).from(sessions).innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, sha(token)), gt(sessions.expiresAt, new Date())));
  if (!row) return null;
  const { passwordHash: _hash, ...user } = row.user;
  void _hash;
  return user;
});

/** Call in every admin page and every admin action. The layout check alone is not a boundary. */
export async function requireAdmin() {
  const u = await currentUser();
  if (!u) redirect("/login?next=/admin");
  if (u.role !== "admin") redirect("/account");
  return u;
}

/** Rate limit keys hold visitor input, so long ones are hashed to fit the column. */
const short = (k: string) => (k.length > 150 ? sha(k) : k);
/** Returns false once `max` attempts are used within the window. */
export async function allow(name: string, max: number, minutes: number) {
  const key = short(name), now = sql.param(new Date(), rateLimits.resetAt), resetAt = new Date(Date.now() + minutes * 60e3);
  // MySQL applies these in column order, so count is worked out before reset_at moves.
  await db.insert(rateLimits).values({ key, count: 1, resetAt }).onDuplicateKeyUpdate({ set: {
    count: sql`if(${rateLimits.resetAt} < ${now}, 1, ${rateLimits.count} + 1)`,
    resetAt: sql`if(${rateLimits.resetAt} < ${now}, ${sql.param(resetAt, rateLimits.resetAt)}, ${rateLimits.resetAt})`,
  } });
  const [row] = await db.select().from(rateLimits).where(eq(rateLimits.key, key));
  return (row?.count ?? 1) <= max;
}
/** Clears a counter after a success, so only failures add up. */
export const forgive = (name: string) => db.delete(rateLimits).where(eq(rateLimits.key, short(name)));
