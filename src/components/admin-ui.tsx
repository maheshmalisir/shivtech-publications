import Link from "next/link";
import { STATUS_LABEL } from "@/lib/format";
export const Head = ({ title, children }: { title: string; children?: React.ReactNode }) => <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="!text-3xl">{title}</h1>{children}</div>;
const TONE: Record<string, string> = { pending: "!bg-sun-soft !text-[#5c4100]", new: "!bg-sun-soft !text-[#5c4100]", unpaid: "!bg-sun-soft !text-[#5c4100]", cancelled: "!bg-coral-soft !text-[#7d1e0d]", delivered: "!bg-leaf-soft !text-[#10491f]", paid: "!bg-leaf-soft !text-[#10491f]", won: "!bg-leaf-soft !text-[#10491f]", closed: "!bg-line !text-ink", refunded: "!bg-line !text-ink" };
export const Status = ({ s }: { s: string }) => <span className={`tag ${TONE[s] ?? ""}`}>{STATUS_LABEL[s] ?? s.charAt(0).toUpperCase() + s.slice(1)}</span>;
export const Tabs = ({ items, on, href }: { items: [string, string][]; on: string; href: (v: string) => string }) => <nav aria-label="Filter" className="mb-4 flex flex-wrap gap-2">{items.map(([v, t]) => <Link key={v} href={href(v)} aria-current={v === on ? "page" : undefined} className={`inline-flex min-h-10 items-center rounded-lg px-3.5 font-semibold ${v === on ? "bg-navy text-white" : "bg-white text-navy ring-1 ring-line hover:bg-sky"}`}>{t}</Link>)}</nav>;
export function Pager({ page, more, href }: { page: number; more: boolean; href: (n: number) => string }) {
  return page > 1 || more ? <div className="mt-4 flex gap-3">{page > 1 && <Link className="btn btn-line btn-sm" href={href(page - 1)}>Newer</Link>}{more && <Link className="btn btn-line btn-sm" href={href(page + 1)}>Older</Link>}</div> : null;
}
export const pageNo = (v?: string) => Math.min(10000, Math.max(1, Math.trunc(Number(v)) || 1));
