import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { deleteBook, saveBook } from "@/app/actions/admin";
import { Head } from "@/components/admin-ui";
import { ConfirmButton } from "@/components/form";
import { db } from "@/db";
import { books } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { BookForm } from "./book-form";
export const metadata: Metadata = { title: "Edit book" };
export default async function EditBook({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const b = id === "new" ? null : /^\d{1,9}$/.test(id) ? (await db.select().from(books).where(eq(books.id, Number(id))))[0] : undefined;
  if (b === undefined) notFound();
  return (
    <div className="max-w-4xl"><Head title={b ? b.title : "Add a book"}>{b?.active && <Link className="link" href={`/books/${b.slug}`} target="_blank">View on store</Link>}</Head>
      <BookForm action={saveBook} b={b} />
      {b && <form action={deleteBook} className="mt-10 border-t border-line pt-6"><input type="hidden" name="id" value={b.id} /><p className="mb-3">To take a book off the store for a while, untick “Show on the store” instead. Past orders keep the book’s name and price.</p><ConfirmButton ask={`Delete "${b.title}" for good?`}>Delete book</ConfirmButton></form>}
    </div>
  );
}
