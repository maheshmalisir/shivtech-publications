import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { books, wishlists } from "@/db/schema";
import { currentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const u = await currentUser();
  const b = z.object({ id: z.number().int().positive().max(2147483647), on: z.boolean() }).safeParse(await req.json().catch(() => null));
  if (!u || !b.success) return new Response(null, { status: u ? 400 : 401 });
  if (!b.data.on) await db.delete(wishlists).where(and(eq(wishlists.userId, u.id), eq(wishlists.bookId, b.data.id)));
  else if ((await db.select({ id: books.id }).from(books).where(eq(books.id, b.data.id))).length) await db.insert(wishlists).values({ userId: u.id, bookId: b.data.id }).onConflictDoNothing();
  return new Response(null, { status: 204 });
}
