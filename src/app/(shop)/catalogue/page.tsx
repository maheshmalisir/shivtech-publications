import type { Metadata } from "next";
import Link from "next/link";
import { PrintButton } from "@/components/print-button";
import { homeBooks } from "@/lib/books";
import { SERIES } from "@/lib/catalogue";
import { rupees } from "@/lib/format";
export const metadata: Metadata = { title: "Book catalogue", description: "The full Shivtech Publications book list with codes, classes and prices. Print it or save it as a PDF.", alternates: { canonical: "/catalogue" } };
/** Always matches the store, because it is made from the same books. */
export default async function Catalogue() {
  const all = await homeBooks();
  return (
    <div className="wrap max-w-4xl pt-8">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="rule">Book catalogue</h1><p className="mt-3 text-lg">Every book, with its code and price.</p></div><PrintButton /></div>
      {SERIES.map((s) => { const list = all.filter((b) => b.series === s.slug).sort((a, b) => (a.code ?? "").localeCompare(b.code ?? "")); return list.length ? (
        <section key={s.slug} className="mt-9 break-inside-avoid"><h2 className="!text-2xl" style={{ color: s.ink }}>{s.name}</h2><p>{s.line}</p>
          <div className="card mt-3 overflow-x-auto"><table className="table"><thead><tr><th>Code</th><th>Book</th><th>Class</th><th>Pages</th><th className="text-right">Price</th></tr></thead><tbody>{list.map((b) => <tr key={b.id}><td className="whitespace-nowrap">{b.code}</td><td><Link className="font-semibold text-navy hover:underline" href={`/books/${b.slug}`}>{b.title}</Link>{b.comingSoon && <span className="tag ml-2 !bg-sun-soft !text-[#5c4100]">Coming soon</span>}</td><td className="whitespace-nowrap">Std. {b.standard}</td><td>{b.pages}</td><td className="text-right font-semibold text-navy">{rupees(b.price)}</td></tr>)}</tbody></table></div></section>) : null; })}
    </div>
  );
}
