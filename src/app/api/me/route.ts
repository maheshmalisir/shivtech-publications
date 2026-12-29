import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { books, wishlists } from "@/db/schema";
import { currentUser } from "@/lib/auth";

const Body = z.object({ wishlist: z.array(z.number().int().positive().max(2147483647)).max(300) });

export async function POST(req: Request) {
  const u = await currentUser();
  if (!u) return Response.json({ me: null });
  const body = Body.safeParse(await req.json().catch(() => null));
  if (body.success && body.data.wishlist.length) {
    const real = await db.select({ id: books.id }).from(books).where(and(inArray(books.id, body.data.wishlist), eq(books.active, true)));
    if (real.length) await db.insert(wishlists).values(real.map((b) => ({ userId: u.id, bookId: b.id }))).onConflictDoNothing();
  }
  const saved = await db.select({ id: wishlists.bookId }).from(wishlists).where(eq(wishlists.userId, u.id));
  return Response.json({ me: { name: u.name, role: u.role }, wishlist: saved.map((w) => w.id) });
}
