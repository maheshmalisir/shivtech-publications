import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { quickBook } from "@/app/actions/admin";
import { Head } from "@/components/admin-ui";
import { BookCover } from "@/components/book-cover";
import { db } from "@/db";
import { books } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { searchSql } from "@/lib/books";
export const metadata: Metadata = { title: "Books and stock" };
export default async function AdminBooks({ searchParams }: { searchParams: Promise<{ q?: string; saved?: string }> }) {
  await requireAdmin();
  const { q, saved } = await searchParams;
  const rows = await db.select().from(books).where(q ? searchSql(String(q)) : undefined).orderBy(asc(books.series), asc(books.standard), asc(books.code)).limit(500);
  return (
    <>
      <Head title="Books and stock"><Link href="/admin/books/new" className="btn">Add a book</Link></Head>
      {saved && <p role="status" className="note-good mb-4">Saved “{saved}”.</p>}
      <form className="mb-4 flex max-w-md gap-2"><input className="field" name="q" type="search" aria-label="Search books" placeholder="Title, code, subject or class" defaultValue={q} /><button className="btn btn-line">Search</button></form>
      <div className="card overflow-x-auto"><table className="table"><thead><tr><th>Book</th><th>Code</th><th>On the store</th><th>Price ₹</th><th>Stock</th><th><span className="sr-only">Save</span></th></tr></thead><tbody>
        {rows.map((b) => (
          <tr key={`${b.id}-${b.price}-${b.stock}`}><td className="min-w-64"><Link href={`/admin/books/${b.id}`} className="flex items-center gap-3"><span className="block w-9 shrink-0"><BookCover book={b} sizes="40px" /></span><span className="link">{b.title}</span></Link></td><td>{b.code}</td>
            <td><span className={`tag ${b.active ? (b.comingSoon ? "!bg-sun-soft !text-[#5c4100]" : "!bg-leaf-soft !text-[#10491f]") : "!bg-line !text-ink"}`}>{!b.active ? "Hidden" : b.comingSoon ? "Coming soon" : "On sale"}</span></td>
            <td><input form={`q${b.id}`} aria-label={`Price of ${b.title}`} name="price" type="number" step="0.01" min="1" defaultValue={b.price / 100} className="field !min-h-10 !w-24" /></td><td><input form={`q${b.id}`} aria-label={`Stock of ${b.title}`} name="stock" type="number" min="0" defaultValue={b.stock} className="field !min-h-10 !w-24" /></td>
            <td><form id={`q${b.id}`} action={quickBook}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="stockWas" value={b.stock} /><button className="btn btn-line btn-sm">Save</button></form></td></tr>))}
      </tbody></table>{!rows.length && <p className="p-6">No books match.</p>}</div>
    </>
  );
}
