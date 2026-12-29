import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { BookGrid } from "@/components/book-card";
import { Shiva } from "@/components/mascot";
import { Crumbs } from "@/components/page-head";
import { findBooks, parseFilters } from "@/lib/books";
import { CLASSES, SERIES, SUBJECTS } from "@/lib/catalogue";

type P = { params: Promise<{ slug: string }>; searchParams: Promise<{ subject?: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const cls = CLASSES.find((x) => x.slug === slug);
  if (!cls) return {};
  return { title: `${cls.name} books`, description: `Buy ${cls.name} books from Shivtech Publications. ${cls.line}`, alternates: { canonical: `/class/${cls.slug}` } };
}

export default async function ClassPage({ params, searchParams }: P) {
  const { slug } = await params;
  const c = CLASSES.find((x) => x.slug === slug);
  if (!c) notFound();
  if (c.series) permanentRedirect(`/series/${c.series}`);
  const { rows } = await findBooks(parseFilters({ class: slug }));
  const subjects = SUBJECTS.filter((s) => rows.some((b) => b.subject === s));
  const chosen = (await searchParams).subject;
  const shown = subjects.includes(chosen ?? "") ? rows.filter((b) => b.subject === chosen) : rows;
  const tab = (on: boolean) => `inline-flex min-h-11 items-center rounded-[10px] px-4 font-display text-[1.0625rem] font-semibold ${on ? "bg-navy text-white" : "bg-paper text-navy hover:bg-sky"}`;
  return (
    <>
      <div className="overflow-hidden bg-sky"><div className="wrap grid grid-cols-[1fr_auto] items-end gap-4 pt-5">
        <div className="self-center pb-8"><Crumbs items={[[c.name]]} /><h1 className="mt-3">{c.name} books</h1><p className="mt-2 max-w-[46ch] text-lg">{c.line}</p></div>
        <Shiva pose={c.mascot} eager sizes="240px" className="h-32 w-28 sm:h-52 sm:w-56" />
      </div></div>
      <div className="wrap pt-8">
        {subjects.length > 1 && <nav aria-label="Subjects" className="flex flex-wrap gap-2"><Link scroll={false} href={`/class/${slug}`} className={tab(shown === rows)}>All subjects</Link>{subjects.map((s) => <Link scroll={false} key={s} href={`/class/${slug}?subject=${encodeURIComponent(s)}`} className={tab(shown !== rows && s === chosen)}>{s}</Link>)}</nav>}
        {SERIES.map((x) => {
          const list = shown.filter((b) => b.series === x.slug);
          return list.length ? (
            <section key={x.slug} aria-labelledby={x.slug} className="mt-12">
              <div className="mb-6 flex flex-wrap items-baseline gap-x-4"><h2 id={x.slug}>{x.name}</h2><p className="text-lg" style={{ color: x.ink }}>{x.line}</p></div>
              <BookGrid books={list} />
            </section>
          ) : null;
        })}
      </div>
    </>
  );
}
