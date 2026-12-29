import { z } from "zod";
import { inArray, and, eq } from "drizzle-orm";
import { db } from "@/db";
import { books } from "@/db/schema";
import { MAX_QTY, priceCart } from "@/lib/orders";

const id = z.number().int().positive().max(2147483647);
const Body = z.union([
  z.object({ lines: z.array(z.object({ id, qty: z.number().int().min(1).max(MAX_QTY) })).max(100) }),
  z.object({ ids: z.array(id).max(300) }),
]);

/** Prices a cart, or looks up wishlist books. */
export async function POST(req: Request) {
  const b = Body.safeParse(await req.json().catch(() => null));
  if (!b.success) return Response.json({ error: "Bad request" }, { status: 400 });
  if ("ids" in b.data) return Response.json(b.data.ids.length ? await db.select().from(books).where(and(inArray(books.id, b.data.ids), eq(books.active, true))) : []);
  return Response.json(await priceCart(b.data.lines));
}
