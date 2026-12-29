import type { Metadata } from "next";
import Link from "next/link";
import { BookGrid } from "@/components/book-card";
import { Empty } from "@/components/empty";
import { Browse } from "@/components/filters";
import { Crumbs } from "@/components/page-head";
import { facets, findBooks, parseFilters } from "@/lib/books";

type SP = Promise<Record<string, string | string[] | undefined>>;
export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const filtered = Object.keys(await searchParams).length > 0;
  return { title: "All books", description: "Browse every Shivtech Publications book by class, series, exam and price.", alternates: { canonical: "/books" }, robots: filtered ? { index: false, follow: true } : undefined };
}

export default async function Books({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const f = parseFilters(sp);
  const [{ rows, total, pages }, options] = await Promise.all([findBooks(f), facets()]);
  const pageHref = (n: number) => {
    const d = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (k !== "page") for (const x of [v].flat()) if (x) d.append(k, x);
    if (n > 1) d.set("page", String(n));
    return `/books${d.size ? `?${d}` : ""}`;
  };
  return (
    <div className="wrap pt-5">
      <Crumbs items={[["All books"]]} />
      <h1 className="mb-8 mt-3">{f.q ? <>Results for “{f.q}”</> : f.sort === "bestselling" ? "Best sellers" : f.sort === "newest" ? "New arrivals" : "All books"}</h1>
      <Browse f={f} facets={options} total={total}>
        {rows.length ? <BookGrid books={rows} eager={4} /> : <Empty pose="observe" title="No books match">Try fewer filters or another word. You can also <Link className="link" href="/books">see all books</Link>.</Empty>}
        {pages > 1 && (
          <nav aria-label="Pages" className="mt-12 flex flex-wrap justify-center gap-2">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => <Link key={n} href={pageHref(n)} aria-current={n === f.page ? "page" : undefined} className={`grid size-11 place-items-center rounded-[9px] font-semibold ${n === f.page ? "bg-navy text-white" : "bg-paper text-navy hover:bg-sky"}`}>{n}</Link>)}
          </nav>
        )}
      </Browse>
    </div>
  );
}
