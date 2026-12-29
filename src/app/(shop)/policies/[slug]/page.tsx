import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/page-head";
import { POLICIES } from "@/lib/policies";
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params; const p = POLICIES.find((x) => x.slug === slug); return p ? { title: p.title, alternates: { canonical: `/policies/${slug}` } } : {}; }
export default async function Policy({ params }: P) {
  const { slug } = await params; const p = POLICIES.find((x) => x.slug === slug);
  if (!p) notFound();
  return <div className="wrap max-w-3xl pt-5"><Crumbs items={[[p.title]]} /><div className="prose mt-3 text-lg"><h1>{p.title}</h1>{p.body.map(([h, ps]) => <section key={h}><h2 className="mb-2">{h}</h2>{ps.map((t) => <p key={t}>{t}</p>)}</section>)}</div></div>;
}
