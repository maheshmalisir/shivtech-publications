import Link from "next/link";
import { and, asc, count, desc, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { Head, Status } from "@/components/admin-ui";
import { db } from "@/db";
import { books, enquiries, orders } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { dayTime, rupees } from "@/lib/format";
import { releaseExpired } from "@/lib/orders";
import { onlinePaymentReady } from "@/lib/settings";

export default async function Overview() {
  await requireAdmin();
  await releaseExpired();
  const live = inArray(orders.status, ["confirmed", "packed", "shipped", "delivered"]);
  const [[sales], [toPack], [toShip], [fresh], low, recent] = await Promise.all([
    db.select({ n: count(), sum: sql<string>`coalesce(sum(${orders.total}), 0)` }).from(orders).where(and(live, gte(orders.createdAt, sql`now() - interval '30 days'`))),
    db.select({ n: count() }).from(orders).where(eq(orders.status, "confirmed")), db.select({ n: count() }).from(orders).where(eq(orders.status, "packed")),
    db.select({ n: count() }).from(enquiries).where(eq(enquiries.status, "new")),
    db.select().from(books).where(and(eq(books.active, true), eq(books.comingSoon, false), lte(books.stock, 10))).orderBy(asc(books.stock)).limit(8),
    db.select().from(orders).orderBy(desc(orders.id)).limit(8),
  ]);
  const tile = (href: string, n: string | number, t: string) => <Link href={href} className="card block p-5 hover:border-blue"><span className="block font-display text-3xl font-bold text-navy">{n}</span>{t}</Link>;
  return (
    <>
      <Head title="Overview" />
      {!onlinePaymentReady() && <p className="mb-5 rounded-card bg-sun-soft px-4 py-3 text-[#5c4100]">Online payment is off because no Razorpay keys are set on the server. Customers can only choose cash on delivery.</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{tile("/admin/orders?status=confirmed", toPack.n, "orders to pack")}{tile("/admin/orders?status=packed", toShip.n, "orders to ship")}{tile("/admin/enquiries", fresh.n, "new enquiries")}{tile("/admin/orders", rupees(Number(sales.sum)), `from ${sales.n} orders in the last 30 days`)}</div>
      <div className="mt-8 grid items-start gap-8 xl:grid-cols-[1.6fr_1fr]">
        <section className="card overflow-x-auto"><h2 className="p-5 pb-2 !text-xl">Latest orders</h2>{recent.length ? <table className="table"><tbody>{recent.map((o) => <tr key={o.id}><td><Link className="link" href={`/admin/orders/${o.id}`}>{o.number}</Link></td><td>{o.name}</td><td className="whitespace-nowrap text-mute">{dayTime(o.createdAt)}</td><td><Status s={o.status} /></td><td className="text-right font-semibold text-navy">{rupees(o.total)}</td></tr>)}</tbody></table> : <p className="p-5 pt-1">Orders will show here as they come in.</p>}</section>
        <section className="card"><h2 className="p-5 pb-2 !text-xl">Low stock</h2>{low.length ? <ul className="px-5 pb-4">{low.map((b) => <li key={b.id} className="flex justify-between gap-3 border-t border-line py-2.5 first:border-0"><Link className="link" href={`/admin/books/${b.id}`}>{b.title}</Link><span className={`font-semibold ${b.stock ? "text-navy" : "text-[#a82812]"}`}>{b.stock} left</span></li>)}</ul> : <p className="p-5 pt-1">Every book on sale has more than 10 copies.</p>}</section>
      </div>
    </>
  );
}
