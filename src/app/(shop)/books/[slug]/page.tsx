import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { BookCard, Price } from "@/components/book-card";
import { BookCover } from "@/components/book-cover";
import { BuyBox, WishButton } from "@/components/buy";
import { JsonLd } from "@/components/json-ld";
import { LookInside } from "@/components/look-inside";
import { Shiva } from "@/components/mascot";
import { Crumbs } from "@/components/page-head";
import { bookBySlug, relatedBooks } from "@/lib/books";
import { classOf, seriesBy } from "@/lib/catalogue";
import { deliveryNote, getSettings, siteUrl } from "@/lib/settings";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const b = await bookBySlug((await params).slug);
  if (!b) return {};
  return { title: b.title, description: b.description.slice(0, 155), alternates: { canonical: `/books/${b.slug}` }, openGraph: { title: b.title, description: b.description.slice(0, 200), ...(b.coverUrl ? { images: [b.coverUrl] } : {}) } };
}

export default async function BookPage({ params }: P) {
  const b = await bookBySlug((await params).slug);
  if (!b) notFound();
  const [related, s] = await Promise.all([relatedBooks(b), getSettings()]);
  const series = seriesBy(b.series), cls = classOf(b);
  const clsHref = cls.series ? `/series/${cls.series}` : `/class/${cls.slug}`;
  const facts: [string, React.ReactNode][] = [
    ["Class", `Std. ${b.standard}`], ...(b.subject ? [["Subject", b.subject] as [string, string]] : []), ...(b.exam ? [["Exam", b.exam] as [string, string]] : []), ...(b.medium ? [["Medium", b.medium] as [string, string]] : []),
    ["Series", <Link key="s" className="link" href={`/series/${series.slug}`}>{series.name}</Link>],
    ...(b.edition ? [["Edition", b.edition] as [string, string]] : []), ...(b.pages ? [["Pages", String(b.pages)] as [string, string]] : []), ...(b.isbn ? [["ISBN", b.isbn] as [string, string]] : []),
    ...(b.code ? [["Book code", b.code] as [string, string]] : []), ["Publisher", "Shivtech Publications"],
  ];
  return (
    <div className="wrap pt-5">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": ["Product", "Book"], name: b.title, description: b.description, url: `${siteUrl()}/books/${b.slug}`,
        ...(b.coverUrl ? { image: siteUrl() + b.coverUrl } : {}), ...(b.isbn ? { isbn: b.isbn } : {}), ...(b.pages ? { numberOfPages: b.pages } : {}),
        brand: { "@type": "Brand", name: "Shivtech Publications" }, publisher: { "@type": "Organization", name: "Shivtech Publications" },
        ...(b.code ? { sku: b.code } : {}),
        ...(b.comingSoon ? {} : { offers: { "@type": "Offer", priceCurrency: "INR", price: (b.price / 100).toFixed(2), availability: `https://schema.org/${b.stock > 0 ? "InStock" : "OutOfStock"}`, itemCondition: "https://schema.org/NewCondition", url: `${siteUrl()}/books/${b.slug}` } }),
      }} />
      <Crumbs items={[[cls.name, clsHref], [b.title]]} />
      <div className="mt-5 grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12">
        <div>
          <div className="grid place-items-center rounded-[20px] px-[16%] py-[9%]" style={{ background: series.tint }}><BookCover book={b} eager sizes="(max-width: 768px) 70vw, 380px" className="w-full max-w-80" /></div>
          <div className="mt-4"><LookInside book={b} contents={b.contents} pages={b.samplePages} pdf={b.samplePdfUrl} /></div>
        </div>
        <div>
          <Link href={`/series/${series.slug}`} className="font-semibold hover:underline" style={{ color: series.ink }}>{series.name}</Link>
          <h1 className="mt-1 !text-[clamp(1.8rem,1.3rem+2vw,2.6rem)]">{b.title}</h1>
          <div className="mt-5"><Price big mrp={b.mrp} price={b.price} /></div>
          <p className="mt-1 text-mute">MRP includes all taxes.</p>
          {!b.comingSoon && <p className={`mt-4 font-semibold ${b.stock > 0 ? "text-[#14702d]" : "text-[#a82812]"}`}>{b.stock < 1 ? "Out of stock" : b.stock <= 5 ? `Only ${b.stock} left` : "In stock"}</p>}
          <div className="mt-3"><BuyBox id={b.id} title={b.title} stock={b.stock} soon={b.comingSoon} /></div>
          <div className="mt-2"><WishButton wide id={b.id} title={b.title} /></div>
          <p className="mt-4 border-y border-line py-4">
            {deliveryNote(s)}.{s.codEnabled === "true" && " Cash on delivery available."} Need many copies? <Link className="link" href="/bulk-orders">Ask for a school quotation</Link>.
          </p>
          <h2 className="mt-8 !text-2xl">About this book</h2>
          <p className="mt-2 max-w-[65ch] whitespace-pre-line text-[1.1rem]">{b.description}</p>
          {b.highlights.length > 0 && <ul className="mt-4 space-y-2">{b.highlights.map((h) => <li key={h} className="flex gap-2.5"><Check size={20} aria-hidden className="mt-1 shrink-0 text-green" />{h}</li>)}</ul>}
          <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 sm:grid-cols-[auto_1fr_auto_1fr]">{facts.map(([k, v]) => <div key={k} className="contents"><dt className="text-mute">{k}</dt><dd className="font-semibold text-navy">{v}</dd></div>)}</dl>
        </div>
      </div>
      {b.contents.length > 0 && (
        <section aria-labelledby="contents" className="mt-14 rounded-[20px] bg-paper p-6 md:p-10">
          <h2 id="contents" className="!text-2xl">What’s inside</h2>
          <ol className="mt-4 gap-x-12 md:columns-2">{b.contents.map((c, i) => <li key={c} className="flex break-inside-avoid gap-3 border-b border-line py-2.5"><span className="w-6 shrink-0 text-right font-display font-semibold tabular-nums" style={{ color: series.ink }}>{i + 1}</span>{c}</li>)}</ol>
        </section>
      )}
      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-16">
          <h2 id="related">Goes well with this book</h2>
          <ul className="noscroll -mx-4 mt-6 flex snap-x scroll-px-4 gap-5 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">{related.map((r) => <li key={r.id} className="w-44 shrink-0 snap-start sm:w-52"><BookCard book={r} /></li>)}</ul>
        </section>
      )}
      <section className="mt-16 flex items-center gap-5 rounded-[20px] p-6 md:p-8" style={{ background: series.tint }}>
        <Shiva pose={series.mascot} sizes="140px" className="h-28 w-28 shrink-0 md:h-36 md:w-36" />
        <div><p className="font-semibold" style={{ color: series.ink }}><span lang={series.slug === "shiv-sure" ? "en" : "mr"} className="text-xl">{series.native}</span> {series.meaning}</p><h2 className="!text-2xl">{series.name}</h2><p className="mt-1 max-w-[60ch]">{series.about}</p><Link className="link mt-2 inline-block" href={`/series/${series.slug}`}>See the full series</Link></div>
      </section>
    </div>
  );
}
