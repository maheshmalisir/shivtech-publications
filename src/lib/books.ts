import "server-only";
import { cache } from "react";
import { and, asc, count, desc, eq, gte, like as contains, inArray, lte, ne, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { banners, books } from "@/db/schema";
import { CLASSES, classOf, COMPUTER } from "./catalogue";

export const PAGE_SIZE = 24;
export type Filters = { q?: string; cls: string[]; std: number[]; series: string[]; subject: string[]; exam: string[]; medium: string[]; max?: number; inStock: boolean; sort: string; page: number };

const list = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]).filter(Boolean).slice(0, 20);
export function parseFilters(sp: Record<string, string | string[] | undefined>): Filters {
  const one = (k: string) => list(sp[k])[0];
  return {
    q: one("q")?.trim().slice(0, 80) || undefined,
    cls: list(sp.class), std: list(sp.std).map(Number).filter((n) => n >= 1 && n <= 12), series: list(sp.series), subject: list(sp.subject), exam: list(sp.exam), medium: list(sp.medium),
    max: Number(one("max")) > 0 ? Math.min(Number(one("max")), 100000) : undefined,
    inStock: one("stock") === "1", sort: one("sort") ?? "featured", page: Math.min(500, Math.max(1, Math.trunc(Number(one("page"))) || 1)),
  };
}

const classSql = (slug: string): SQL | undefined => {
  const c = CLASSES.find((x) => x.slug === slug);
  if (!c) return undefined;
  return c.series ? eq(books.series, c.series) : and(inArray(books.standard, c.standards), ne(books.series, COMPUTER));
};

/** Every word must match somewhere, so "physics 12" and "12th physics prayaas" both work. */
export function searchSql(q: string): SQL | undefined {
  const words = q.toLowerCase().replace(/[%_\\]/g, " ").split(/\s+/).filter((w) => w && w !== "shiv" && !["std", "std.", "class", "standard", "book", "books"].includes(w)).slice(0, 8);
  return and(...words.map((w) => {
    const num = w.match(/^(\d{1,2})(st|nd|rd|th)?$/);
    const alias = ({ math: "maths", mathematics: "maths", bio: "biology", chem: "chemistry", mhtcet: "cet", history: "social", geography: "social" } as Record<string, string>)[w] ?? w;
    const like = `%${alias}%`;
    if (num) return or(eq(books.standard, Number(num[1])), contains(books.isbn, `%${num[1]}%`));
    if (/^\d+$/.test(alias) && alias.length <= 2) return eq(books.standard, Number(alias));
    return or(contains(books.title, like), contains(books.subject, like), contains(books.series, like), contains(books.medium, like), contains(books.isbn, like), contains(books.code, like), contains(books.exam, like));
  }));
}

export async function findBooks(f: Filters) {
  const where = and(
    eq(books.active, true),
    f.q ? searchSql(f.q) : undefined,
    f.cls.length ? or(...f.cls.map(classSql)) : undefined,
    f.std.length ? inArray(books.standard, f.std) : undefined,
    f.series.length ? inArray(books.series, f.series) : undefined,
    f.subject.length ? inArray(books.subject, f.subject) : undefined,
    f.exam.length ? inArray(books.exam, f.exam) : undefined,
    f.medium.length ? inArray(books.medium, f.medium) : undefined,
    f.max ? lte(books.price, f.max * 100) : undefined,
    f.inStock ? and(gte(books.stock, 1), eq(books.comingSoon, false)) : undefined,
  );
  const sold = sql`(select coalesce(sum(i.qty), 0) from order_items i join orders o on o.id = i.order_id where i.book_id = ${books.id} and o.status in ('confirmed', 'packed', 'shipped', 'delivered'))`;
  const order = f.sort === "bestselling" ? [asc(books.comingSoon), desc(sold), desc(books.featured), asc(books.code)] : f.sort === "price-low" ? [asc(books.price)] : f.sort === "price-high" ? [desc(books.price)] : f.sort === "newest" ? [desc(books.createdAt)]
    : f.sort === "title" ? [asc(books.title)] : [asc(books.comingSoon), desc(books.featured), asc(books.code)];
  const [rows, [{ n }]] = await Promise.all([
    db.select().from(books).where(where).orderBy(...order, asc(books.id)).limit(PAGE_SIZE).offset((f.page - 1) * PAGE_SIZE),
    db.select({ n: count() }).from(books).where(where),
  ]);
  return { rows, total: n, pages: Math.max(1, Math.ceil(n / PAGE_SIZE)) };
}

export const bookBySlug = cache(async (slug: string) => (await db.select().from(books).where(and(eq(books.slug, slug), eq(books.active, true))))[0]);
export const booksInSeries = (slug: string) => db.select().from(books).where(and(eq(books.series, slug), eq(books.active, true))).orderBy(asc(books.standard), asc(books.comingSoon), asc(books.code), asc(books.id));
export const relatedBooks = (b: { id: number; standard: number; series: string; subject: string }) =>
  db.select().from(books).where(and(eq(books.active, true), ne(books.id, b.id), b.series === COMPUTER ? eq(books.series, b.series) : and(eq(books.standard, b.standard), ne(books.series, COMPUTER))))
    .orderBy(asc(books.comingSoon), desc(eq(books.series, b.series)), sql`abs(${books.standard} - ${b.standard})`, asc(books.id)).limit(6);
/** Real sales first, then the books marked as bestsellers in the admin. */
export const bestsellers = async (n: number) => (await findBooks(parseFilters({ sort: "bestselling" }))).rows.filter((b) => !b.comingSoon).slice(0, n);
/** Which series each class has, for the menus. */
export const menuSeries = cache(() => db.selectDistinct({ standard: books.standard, series: books.series }).from(books).where(eq(books.active, true)));
export const homeBooks = () => db.select().from(books).where(eq(books.active, true)).orderBy(asc(books.comingSoon), desc(books.featured), asc(books.code), asc(books.id));
/** Filter choices that at least one live book has. */
export async function facets() {
  const rows = await db.selectDistinct({ standard: books.standard, series: books.series, subject: books.subject, exam: books.exam, medium: books.medium }).from(books).where(eq(books.active, true));
  const has = (k: "series" | "subject" | "exam" | "medium") => [...new Set(rows.map((r) => r[k]))].filter(Boolean);
  return { cls: CLASSES.filter((c) => rows.some((r) => classOf(r) === c)).map((c) => c.slug), series: has("series"), subject: has("subject"), exam: has("exam"), medium: has("medium") };
}
export type Facets = Awaited<ReturnType<typeof facets>>;
export const liveBanners = () => db.select().from(banners).where(eq(banners.active, true)).orderBy(asc(banners.sort), asc(banners.id));
