import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { books } from "@/db/schema";
import { searchSql } from "@/lib/books";
import { seriesBy } from "@/lib/catalogue";
import { rupees } from "@/lib/format";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim().slice(0, 80) ?? "";
  if (q.length < 2) return Response.json([]);
  const rows = await db.select().from(books).where(and(eq(books.active, true), searchSql(q))).orderBy(desc(books.featured), desc(books.standard)).limit(6);
  return Response.json(rows.map((b) => ({ slug: b.slug, title: b.title, price: rupees(b.price), color: seriesBy(b.series).color })));
}
