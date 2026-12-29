import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { Head } from "@/components/admin-ui";
import { Shiva } from "@/components/mascot";
import { db } from "@/db";
import { banners } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
export const metadata: Metadata = { title: "Banners" };
const BG = { sky: "#dfeffe", sun: "#ffedbf", coral: "#ffe0d8", leaf: "#dbf3de" };
export default async function Banners() {
  await requireAdmin();
  const rows = await db.select().from(banners).orderBy(asc(banners.sort), asc(banners.id));
  return (<><Head title="Homepage banners"><Link className="btn" href="/admin/banners/new">Add a banner</Link></Head>
    <ul className="space-y-3">{rows.map((b) => <li key={b.id}><Link href={`/admin/banners/${b.id}`} className="card flex items-center gap-4 overflow-hidden pr-5 hover:border-blue"><span className="block shrink-0 p-2" style={{ background: BG[b.theme] }}><Shiva pose={b.mascot} sizes="100px" className="size-20" /></span><span className="grow py-3"><strong className="block font-display text-lg text-navy">{b.title.replace("|", " ")}</strong>{b.subtitle}</span><span className={`tag ${b.active ? "!bg-leaf-soft !text-[#10491f]" : "!bg-line !text-ink"}`}>{b.active ? "Live" : "Hidden"}</span></Link></li>)}</ul>{!rows.length && <p>No banners yet.</p>}</>);
}
