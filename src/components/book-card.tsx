import Link from "next/link";
import type { Book } from "@/db/schema";
import { percentOff, rupees } from "@/lib/format";
import { seriesBy } from "@/lib/catalogue";
import { BookCover } from "./book-cover";
import { AddButton, WishButton } from "./buy";

export function Price({ mrp, price, big }: { mrp: number; price: number; big?: boolean }) {
  const off = percentOff(mrp, price);
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 leading-tight">
      <span className={`font-display font-bold text-navy ${big ? "text-3xl" : "text-xl"}`}>{rupees(price)}</span>
      {off > 0 && <><span className="text-mute"><span className="sr-only">MRP </span><s>{rupees(mrp)}</s></span><span className="font-semibold text-[#14702d]">{off}% off</span></>}
    </p>
  );
}

export function BookCard({ book, eager }: { book: Book; eager?: boolean }) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative grid place-items-center rounded-card px-[14%] pb-[9%] pt-[11%]" style={{ background: seriesBy(book.series).tint }}>
        <BookCover book={book} eager={eager} className="lift w-full" />
      </div>
      <div className="flex grow flex-col pt-3">
        <h3 className="mb-2 text-[1.0625rem] font-semibold leading-snug tracking-normal" style={{ fontStretch: "100%" }}>
          <Link href={`/books/${book.slug}`} className="after:absolute after:inset-0 after:content-[''] group-hover:text-blue-deep">{book.title}</Link>
        </h3>
        <div className="mb-2.5 mt-auto flex items-center justify-between gap-2"><Price mrp={book.mrp} price={book.price} /><div className="relative z-10 shrink-0"><WishButton id={book.id} title={book.title} /></div></div>
        <div className="relative z-10"><AddButton small id={book.id} title={book.title} stock={book.stock} soon={book.comingSoon} /></div>
      </div>
    </article>
  );
}

export const BookGrid = ({ books, eager = 0 }: { books: Book[]; eager?: number }) => (
  <ul className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
    {books.map((b, i) => <li key={b.id}><BookCard book={b} eager={i < eager} /></li>)}
  </ul>
);
