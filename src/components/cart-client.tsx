"use client";
import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Book } from "@/db/schema";
import { rupees } from "@/lib/format";
import { BookCard } from "./book-card";
import { BookCover } from "./book-cover";
import { Stepper } from "./buy";
import { Empty } from "./empty";
import { useStore } from "./store";

export type Priced = { items: { book: Book; qty: number }[]; subtotal: number; saved: number; shipping: number; total: number; freeAbove: number };

async function post<T>(body: unknown, signal: AbortSignal): Promise<T> {
  const r = await fetch("/api/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

/** Live prices for the browser's cart. Books that left the store are dropped from the cart. */
export function usePricedCart(refreshKey: unknown = 0) {
  const { cart, ready, setQty } = useStore();
  const [data, setData] = useState<Priced | null>(null);
  const [error, setError] = useState(false);
  const [tries, setTries] = useState(0);
  const key = JSON.stringify(cart);
  useEffect(() => {
    if (!ready || key === "[]") return;
    const c = new AbortController();
    post<Priced>({ lines: JSON.parse(key) }, c.signal).then((d) => {
      setError(false); setData(d);
      for (const l of JSON.parse(key) as { id: number }[]) if (!d.items.some((i) => i.book.id === l.id)) setQty(l.id, 0);
    }).catch((e) => { if (e.name !== "AbortError") setError(true); });
    return () => c.abort();
  }, [key, ready, tries, refreshKey, setQty]);
  return { data, error, retry: () => setTries((n) => n + 1), empty: ready && !cart.length, stale: !data || JSON.stringify(data.items.map((i) => [i.book.id, i.qty])) !== JSON.stringify(cart.map((l) => [l.id, l.qty])) };
}

export function Totals({ d }: { d: Priced }) {
  const row = "flex justify-between gap-4";
  return (
    <dl className="space-y-1.5">
      <div className={row}><dt>Books</dt><dd className="tabular-nums">{rupees(d.subtotal)}</dd></div>
      <div className={row}><dt>Delivery</dt><dd className="tabular-nums">{d.shipping ? rupees(d.shipping) : d.freeAbove ? "Free" : "Included"}</dd></div>
      <div className={`${row} border-t border-line pt-2.5 font-display text-xl font-bold text-navy`}><dt>Total</dt><dd className="tabular-nums">{rupees(d.total)}</dd></div>
      {d.saved > 0 && <div className="font-semibold text-[#14702d]">You save {rupees(d.saved)} on MRP</div>}
    </dl>
  );
}

const Loading = () => <div role="status" className="space-y-4 py-4"><span className="sr-only">Loading</span>{[0, 1].map((i) => <div key={i} className="h-32 animate-pulse rounded-card bg-paper" />)}</div>;
export const LoadError = ({ retry }: { retry: () => void }) => <div role="alert" className="note-bad">We could not load the latest prices. Check your connection. <button type="button" className="link" onClick={retry}>Try again</button></div>;

export function CartView() {
  const { setQty } = useStore();
  const { data, error, retry, empty, stale } = usePricedCart();
  if (empty) return <Empty pose="backpack" title="Your cart is empty"><p>Shiva’s bag has room for a few books.</p><Link href="/books" className="btn mt-5">Browse books</Link></Empty>;
  if (error) return <LoadError retry={retry} />;
  if (!data) return <Loading />;
  const short = data.items.filter((i) => i.book.stock < i.qty);
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
      <ul className="divide-y divide-line border-y border-line">
        {data.items.map(({ book, qty }) => (
          <li key={book.id} className="flex gap-4 py-5 sm:gap-6">
            <Link href={`/books/${book.slug}`} className="w-20 shrink-0 sm:w-24" tabIndex={-1} aria-hidden><BookCover book={book} sizes="100px" /></Link>
            <div className="flex grow flex-col gap-2 sm:flex-row sm:justify-between">
              <div><Link href={`/books/${book.slug}`} className="font-display text-lg font-semibold leading-snug text-navy hover:underline">{book.title}</Link><p className="text-mute">{rupees(book.price)} each</p>
                {book.stock < qty && <p className="font-semibold text-[#a82812]">{book.stock > 0 ? `Only ${book.stock} in stock` : "Out of stock"}</p>}</div>
              <div className="flex items-center gap-3 sm:items-start"><Stepper label={book.title} value={qty} max={Math.max(book.stock, 1)} onChange={(n) => setQty(book.id, n)} />
                <button type="button" className="grid size-11 place-items-center rounded-lg text-mute hover:bg-coral-soft hover:text-red" aria-label={`Remove ${book.title}`} onClick={() => setQty(book.id, 0)}><Trash2 size={19} /></button>
                <p className="ml-auto min-w-16 text-right font-display text-lg font-semibold text-navy tabular-nums sm:pt-1.5">{rupees(book.price * qty)}</p></div>
            </div>
          </li>
        ))}
      </ul>
      <aside aria-label="Order summary" className={`card p-6 transition-opacity ${stale ? "opacity-60" : ""}`}>
        <h2 className="mb-4 !text-xl">Order summary</h2>
        <Totals d={data} />
        {data.freeAbove > 0 && data.shipping > 0 && <p className="mt-3 rounded-lg bg-sun-soft px-3 py-2">Add {rupees(data.freeAbove - data.subtotal)} more for free delivery.</p>}
        {short.length ? <p className="note-bad mt-4">Reduce the quantity of books marked above to continue.</p> : <Link href="/checkout" className="btn mt-5 w-full">Go to checkout</Link>}
        <p className="mt-4 text-center"><Link className="link" href="/books">Continue shopping</Link></p>
      </aside>
    </div>
  );
}

export function WishlistView() {
  const { wishlist, ready } = useStore();
  const [books, setBooks] = useState<Book[] | null>(null);
  const [error, setError] = useState(false);
  const [tries, setTries] = useState(0);
  const key = JSON.stringify(wishlist);
  useEffect(() => {
    if (!ready || key === "[]") return;
    const c = new AbortController();
    post<Book[]>({ ids: JSON.parse(key) }, c.signal).then((b) => { setError(false); setBooks(b); }).catch((e) => { if (e.name !== "AbortError") setError(true); });
    return () => c.abort();
  }, [key, ready, tries]);
  const shown = books?.filter((b) => wishlist.includes(b.id));
  if (ready && (!wishlist.length || shown?.length === 0)) return <Empty pose="think" title="Nothing saved yet"><p>Tap the heart on any book to keep it here.</p><Link href="/books" className="btn mt-5">Browse books</Link></Empty>;
  if (error) return <LoadError retry={() => setTries((n) => n + 1)} />;
  if (!shown) return <Loading />;
  return <ul className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">{shown.map((b) => <li key={b.id}><BookCard book={b} /></li>)}</ul>;
}
