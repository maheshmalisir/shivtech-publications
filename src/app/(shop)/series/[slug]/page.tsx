import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookGrid } from "@/components/book-card";
import { BookCover } from "@/components/book-cover";
import { Empty } from "@/components/empty";
import { Shiva } from "@/components/mascot";
import { Crumbs } from "@/components/page-head";
import { booksInSeries } from "@/lib/books";
import { SERIES } from "@/lib/catalogue";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const s = SERIES.find((x) => x.slug === slug);
  return s ? { title: `${s.name} series`, description: `${s.line} ${s.about}`.slice(0, 158), alternates: { canonical: `/series/${s.slug}` } } : {};
}

export default async function SeriesPage({ params }: P) {
  const { slug } = await params;
  const s = SERIES.find((x) => x.slug === slug);
  if (!s) notFound();
  const books = await booksInSeries(slug);
  const computer = slug === "shivtech-computer-books";
  const stds = [...new Set(books.map((b) => b.standard))].sort((a, b) => a - b);
  const others = SERIES.filter((x) => x.slug !== slug && x.group === s.group).concat(SERIES.filter((x) => x.group !== s.group)).slice(0, 3);
  return (
    <>
      <div className="overflow-hidden" style={{ background: s.tint }}>
        <div className="wrap pt-5"><Crumbs items={[["Our series", "/series"], [s.name]]} /></div>
        <div className="wrap grid items-end gap-6 md:grid-cols-[1.1fr_1fr]">
          <div className="py-8 md:self-center md:py-14">
            <p className="text-xl font-semibold" style={{ color: s.ink }}><span lang={s.slug === "shiv-sure" ? "en" : "mr"} className="text-3xl">{s.native}</span> <span className="ml-1">{s.meaning}</span></p>
            <h1 className="mt-1">{s.name}</h1>
            <p className="mt-4 max-w-[52ch] text-lg">{s.about}</p>
            <p className="mt-3 max-w-[52ch] text-lg"><strong className="font-semibold text-navy">Best for:</strong> {/^(Std|HSC)/.test(s.forWho) ? s.forWho : s.forWho.charAt(0).toLowerCase() + s.forWho.slice(1)}</p>
          </div>
          <div className="relative h-60 md:h-96">
            <div className="absolute bottom-[-8%] left-0 flex w-[62%] items-end" aria-hidden>{books.slice(0, 2).map((b, i) => <div key={b.id} className={`w-1/2 ${i ? "translate-y-[8%] rotate-3" : "-rotate-3"}`}><BookCover book={b} eager sizes="180px" /></div>)}</div>
            <Shiva pose={s.mascot} eager sizes="360px" className="!absolute bottom-0 right-0 h-[88%] w-[52%]" />
          </div>
        </div>
      </div>
      <div className="wrap pt-12">
        {computer ? <>{books.length ? <><h2 className="mb-6">Choose a class</h2><BookGrid books={books} /></> : <Empty pose="desk" title="Titles coming to the store soon">We are adding the computer books for Std. 1 to 10. Schools can <Link className="link" href="/bulk-orders">ask us about them now</Link>.</Empty>}</>
          : stds.map((n) => <section key={n} aria-labelledby={`std-${n}`} className="mb-14"><h2 id={`std-${n}`} className="mb-6">Std. {n}{n > 10 ? " Science" : " SSC"}</h2><BookGrid books={books.filter((b) => b.standard === n)} /></section>)}
        <section aria-labelledby="more" className="mt-14 border-t border-line pt-10"><h2 id="more" className="!text-2xl">More from Shivtech</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">{others.map((o) => <li key={o.slug}><Link href={`/series/${o.slug}`} className="group flex h-full items-center gap-4 rounded-card p-4" style={{ background: o.tint }}><Shiva pose={o.mascot} sizes="90px" className="size-20 shrink-0" /><span><span className="block font-display text-xl font-bold text-navy group-hover:underline">{o.name}</span>{o.line}</span></Link></li>)}</ul>
        </section>
      </div>
    </>
  );
}
