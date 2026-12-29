import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { books } from "@/db/schema";
import { CLASSES, SERIES } from "@/lib/catalogue";
import { POLICIES } from "@/lib/policies";
import { siteUrl } from "@/lib/settings";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = siteUrl();
  const rows = await db.select({ slug: books.slug, at: books.updatedAt }).from(books).where(eq(books.active, true));
  return [
    ...["", "/books", "/series", "/catalogue", "/bulk-orders", "/about", "/contact", ...CLASSES.filter((c) => !c.series).map((c) => `/class/${c.slug}`), ...SERIES.map((s) => `/series/${s.slug}`), ...POLICIES.map((p) => `/policies/${p.slug}`)].map((p) => ({ url: u + p })),
    ...rows.map((b) => ({ url: `${u}/books/${b.slug}`, lastModified: b.at })),
  ];
}
