import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, like as contains, or } from "drizzle-orm";
import { Head, pageNo, Pager, Status, Tabs } from "@/components/admin-ui";
import { db } from "@/db";
import { ORDER_STATUSES, orders } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { dayTime, rupees, STATUS_LABEL } from "@/lib/format";
import { releaseExpired } from "@/lib/orders";
export const metadata: Metadata = { title: "Orders" };
const SIZE = 50;
export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  await requireAdmin(); await releaseExpired();
  const sp = await searchParams;
  const st = ORDER_STATUSES.find((s) => s === sp.status), page = pageNo(sp.page), q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const like = `%${q.replace(/[%_\\]/g, "")}%`;
  const rows = await db.select().from(orders).where(and(st ? eq(orders.status, st) : undefined, q ? or(contains(orders.number, like), contains(orders.name, like), contains(orders.phone, like), contains(orders.email, like)) : undefined)).orderBy(desc(orders.id)).limit(SIZE + 1).offset((page - 1) * SIZE);
  const href = (o: { status?: string; page?: number }) => { const d = new URLSearchParams(); const s = o.status ?? st ?? ""; if (s) d.set("status", s); if (q) d.set("q", q); if (o.page && o.page > 1) d.set("page", String(o.page)); return `/admin/orders?${d}`; };
  return (
    <>
      <Head title="Orders" />
      <Tabs on={st ?? ""} href={(v) => href({ status: v })} items={[["", "All"], ...ORDER_STATUSES.map((s) => [s, STATUS_LABEL[s]] as [string, string])]} />
      <form className="mb-4 flex max-w-md gap-2">{st && <input type="hidden" name="status" value={st} />}<input className="field" name="q" type="search" aria-label="Search orders" placeholder="Order number, name, phone or email" defaultValue={q} /><button className="btn btn-line">Search</button></form>
      <div className="card overflow-x-auto"><table className="table"><thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th>Status</th><th>Payment</th><th className="text-right">Total</th></tr></thead><tbody>
        {rows.slice(0, SIZE).map((o) => <tr key={o.id}><td><Link className="link" href={`/admin/orders/${o.id}`}>{o.number}</Link></td><td>{o.name}<span className="block text-mute">{o.address.city}</span></td><td className="whitespace-nowrap">{dayTime(o.createdAt)}</td><td><Status s={o.status} /></td><td className="whitespace-nowrap"><Status s={o.paymentStatus} /> <span className="text-mute">{o.paymentMethod === "cod" ? "COD" : "Online"}</span></td><td className="text-right font-semibold text-navy">{rupees(o.total)}</td></tr>)}
      </tbody></table>{!rows.length && <p className="p-6">No orders here.</p>}</div>
      <Pager page={page} more={rows.length > SIZE} href={(n) => href({ page: n })} />
    </>
  );
}
