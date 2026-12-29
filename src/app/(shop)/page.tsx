import Link from "next/link";
import type { Metadata } from "next";
import { BookGrid } from "@/components/book-card";
import { BookCover } from "@/components/book-cover";
import { FeaturedTabs } from "@/components/featured-tabs";
import { Hero } from "@/components/hero";
import { JsonLd } from "@/components/json-ld";
import { Shiva } from "@/components/mascot";
import type { Book } from "@/db/schema";
import { homeBooks, liveBanners } from "@/lib/books";
import { classOf, CLASSES, COMPUTER, SERIES } from "@/lib/catalogue";
import { deliveryNote, getSettings, onlinePaymentReady, siteUrl } from "@/lib/settings";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Three covers that belong with a banner, chosen from where its button leads. */
function booksFor(href: string, all: Book[], i: number) {
  const slug = href.split("/").pop();
  const same = all.filter((b) => b.series === slug || classOf(b).slug === slug);
  const pool = same.length >= 3 ? same : all;
  const picks = SERIES.flatMap((s) => pool.filter((b) => b.series === s.slug).slice(0, 1)).slice(i);
  return (picks.length >= 3 ? picks : pool).slice(0, 3);
}

/** One cover from each series, standing on a shelf. */
function Shelf({ title, group, all }: { title: string; group: "board" | "entrance"; all: Book[] }) {
  const list = SERIES.filter((x) => x.group === group);
  return (
    <div className="mt-10">
      <h3 className="text-[1.35rem]">{title}</h3>
      <ul className={`noscroll -mx-4 mt-5 flex snap-x scroll-px-4 gap-5 overflow-x-auto px-4 pt-3 md:mx-0 md:grid md:gap-8 md:px-0 ${group === "board" ? "md:grid-cols-5" : "md:grid-cols-3"}`}>
        {list.map((x) => {
          const b = all.find((k) => k.series === x.slug);
          return (
            <li key={x.slug} className={`w-40 shrink-0 snap-start ${group === "board" ? "md:w-auto" : "md:w-auto"}`}>
              <Link href={`/series/${x.slug}`} className={`group block ${group === "entrance" ? "md:grid md:grid-cols-[9.5rem_1fr] md:items-center md:gap-5" : ""}`}>
                <div className="border-b-[6px] border-[#c9d8ea] px-2">{b ? <BookCover book={b} sizes="200px" className="lift origin-bottom" /> : <div className="book" style={{ background: x.color }} />}</div>
                <div className="pt-4">
                  <p className="font-semibold leading-tight" style={{ color: x.ink }}><span lang={x.slug === "shiv-sure" ? "en" : "mr"} className="block text-xl">{x.native}</span>{x.meaning}</p>
                  <h4 className="mt-1 text-[1.35rem] group-hover:underline">{x.name}</h4>
                  <p className="mt-1 leading-snug">{x.line}</p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const classHref = (c: (typeof CLASSES)[number]) => (c.series ? `/series/${c.series}` : `/class/${c.slug}`);

export default async function Home() {
  const [all, banners, s] = await Promise.all([homeBooks(), liveBanners(), getSettings()]);
  const computer = all.filter((b) => b.series === COMPUTER).sort((a, b) => a.standard - b.standard);
  const tabs = CLASSES.map((c) => ({ c, books: all.filter((b) => classOf(b).slug === c.slug).slice(0, 8) })).filter((t) => t.books.length);
  const facts = [
    ["Pay your way", [onlinePaymentReady() && "UPI, cards and net banking", s.codEnabled === "true" && "cash on delivery"].filter(Boolean).join(", or ") || "Simple, secure checkout", "secure"],
    ["Delivery across India", deliveryNote(s), "globe"],
    ["Straight from the publisher", "Original books, sent by us", "books"],
  ].map(([t, d, m]) => ({ t, d: d.charAt(0).toUpperCase() + d.slice(1), m }));

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [
        { "@type": "Organization", "@id": `${siteUrl()}/#org`, name: "Shivtech Publications", url: siteUrl(), logo: `${siteUrl()}/brand/icon-512.png` },
        { "@type": "WebSite", name: "Shivtech Publications", url: siteUrl(), publisher: { "@id": `${siteUrl()}/#org` } },
      ] }} />
      {!banners.length && <h1 className="sr-only">Shivtech Publications bookstore</h1>}
      <Hero slides={banners.map((banner, i) => ({ banner, books: booksFor(banner.ctaHref, all, i) }))} />

      <section aria-labelledby="by-class" className="wrap pt-14 md:pt-16">
        <h2 id="by-class">Which class are you in?</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CLASSES.map((c, i) => (
            <li key={c.slug}>
              <Link href={classHref(c)} className="group flex h-full min-h-36 items-end overflow-hidden rounded-card lg:min-h-64 lg:flex-col lg:items-stretch" style={{ background: ["#ffedbf", "#dfeffe", "#ffe0d8", "#dbf3de"][i] }}>
                <div className="grow self-center p-5 lg:self-stretch lg:pb-0">
                  <h3 className="text-[1.45rem]">{c.series ? <>Computer Books<br />Std. 1 to 10</> : c.name}</h3>
                  <p className="mt-1 leading-snug">{c.line}</p>
                </div>
                <Shiva pose={c.mascot} sizes="220px" className="lift mr-2 h-32 w-36 shrink-0 lg:mr-0 lg:h-36 lg:w-full" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="featured" className="wrap pt-16 md:pt-20">
        <h2 id="featured" className="mb-5">Choose your books</h2>
        <FeaturedTabs start={[...tabs].sort((a, b) => b.books.length - a.books.length)[0]?.c.slug} tabs={tabs.map(({ c, books }) => ({ id: c.slug, label: c.short.replace("–", " to "), href: classHref(c), content: <BookGrid books={books} /> }))} />
      </section>

      <section aria-labelledby="series" className="mt-16 bg-paper py-14 md:mt-20 md:py-20">
        <div className="wrap">
          <h2 id="series">Find your series</h2>
          <p className="mt-3 max-w-[62ch] text-lg">Every Shiv series has its own purpose. Start with the exam you are preparing for.</p>
          <Shelf title="For school and board exams" group="board" all={all} />
          <Shelf title="For entrance exams" group="entrance" all={all} />
        </div>
      </section>

      <section aria-labelledby="computer" className="wrap pt-16 md:pt-20">
        {computer.length > 0 ? (
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-14">
            <div>
              <h2 id="computer">A computer book for every class</h2>
              <p className="mt-3 text-lg">Std. 1 to Std. 10. Choose your child’s class.</p>
              <Link href="/series/shivtech-computer-books" className="btn btn-line mt-5">See the full series</Link>
            </div>
            <ul className="grid grid-cols-5 gap-x-2.5 gap-y-5 sm:gap-x-5">
              {computer.slice(0, 10).map((b) => (
                <li key={b.id}><Link href={`/books/${b.slug}`} className="group block text-center font-display font-semibold text-navy"><BookCover book={b} sizes="140px" className="lift" /><span className="mt-2 block text-[0.95rem] sm:text-base">Std. {b.standard}</span></Link></li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="grid items-end gap-4 overflow-hidden rounded-[20px] bg-leaf-soft md:grid-cols-[1.35fr_1fr]">
            <div className="p-7 pb-2 md:p-12"><h2 id="computer">Computer books for Std. 1 to 10</h2><p className="mt-3 max-w-[48ch] text-lg">Our computer series is on its way to the online store. Schools can ask about it today.</p><Link href="/series/shivtech-computer-books" className="btn mt-6">About the series</Link></div>
            <Shiva pose="desk" sizes="380px" className="mx-auto h-52 w-72 md:h-72 md:w-96" />
          </div>
        )}
      </section>

      <section aria-labelledby="schools" className="wrap pt-16 md:pt-20">
        <div className="relative grid items-end overflow-hidden rounded-[20px] bg-navy md:grid-cols-[1.35fr_1fr]">
          <div className="p-7 pb-4 text-[#d5e2f5] md:p-12">
            <h2 id="schools" className="!text-white">Buying for a school, class or library?</h2>
            <p className="mt-3 max-w-[48ch] text-lg">Send us the classes, titles and number of copies. Our team will reply with availability and a quotation.</p>
            <Link href="/bulk-orders" className="btn mt-6 !bg-sun !text-navy hover:!bg-white">Request a quotation</Link>
          </div>
          <div className="relative mx-auto h-60 w-full max-w-md md:h-full md:min-h-72"><div className="absolute inset-x-6 bottom-0 h-[78%] rounded-t-full bg-[#17427f]" /><Shiva pose="teacher" sizes="420px" className="!absolute inset-x-4 bottom-2 h-[88%]" /></div>
        </div>
      </section>

      <section aria-label="Shopping with us" className="wrap pt-12">
        <ul className="grid gap-6 sm:grid-cols-3">
          {facts.map((f) => <li key={f.t} className="flex items-center gap-4"><Shiva pose={f.m} sizes="80px" className="size-20 shrink-0" /><div><h3>{f.t}</h3><p className="leading-snug">{f.d}</p></div></li>)}
        </ul>
      </section>
    </>
  );
}
