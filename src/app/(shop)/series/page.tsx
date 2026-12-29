import type { Metadata } from "next";
import Link from "next/link";
import { Shiva } from "@/components/mascot";
import { Crumbs } from "@/components/page-head";
import { SERIES } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Our series", description: "Shivtech Publications series for SSC, HSC, NEET, JEE, MHT-CET and computer learning.", alternates: { canonical: "/series" } };
export default function SeriesIndex() {
  return (
    <div className="wrap pt-5"><Crumbs items={[["Our series"]]} /><h1 className="mt-3">Our series</h1>
      <ul className="mt-8 grid gap-5 md:grid-cols-2">{SERIES.map((s) => (
        <li key={s.slug}><Link href={`/series/${s.slug}`} className="group flex h-full items-end gap-2 overflow-hidden rounded-[20px]" style={{ background: s.tint }}>
          <div className="grow self-center p-6 md:p-8"><p className="font-semibold" style={{ color: s.ink }}><span lang={s.slug === "shiv-sure" ? "en" : "mr"} className="text-xl">{s.native}</span> {s.meaning}</p><h2 className="mt-1">{s.name}</h2><p className="mt-2">{s.about}</p></div>
          <Shiva pose={s.mascot} sizes="200px" className="lift mr-4 h-36 w-28 shrink-0 md:h-52 md:w-44" />
        </Link></li>))}</ul>
    </div>
  );
}
