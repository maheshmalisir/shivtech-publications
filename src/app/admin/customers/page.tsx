import type { Metadata } from "next";
import Link from "next/link";
import { and, count, desc, eq, like as contains, inArray, max, or, sum } from "drizzle-orm";
import { Head, pageNo, Pager } from "@/components/admin-ui";
import { db } from "@/db";
import { orders, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { day, rupees } from "@/lib/format";
export const metadata: Metadata = { title: "Customers" };
const SIZE = 50;
export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requireAdmin();
  const sp = await searchParams; const page = pageNo(sp.page), q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "", like = `%${q.replace(/[%_\\]/g, "")}%`;
  const rows = await db.select({ id: users.id, name: users.name, email: users.email, phone: users.phone, at: users.createdAt, n: count(orders.id), spent: sum(orders.total), last: max(orders.createdAt) }).from(users)
    .leftJoin(orders, and(eq(orders.userId, users.id), inArray(orders.status, ["confirmed", "packed", "shipped", "delivered"])))
    .where(and(eq(users.role, "customer"), q ? or(contains(users.name, like), contains(users.email, like), contains(users.phone, like)) : undefined)).groupBy(users.id).orderBy(desc(users.id)).limit(SIZE + 1).offset((page - 1) * SIZE);
  return (
    <>
      <Head title="Customers" /><p className="-mt-3 mb-5">People with an account. Guest buyers appear in Orders.</p>
      <form className="mb-4 flex max-w-md gap-2"><input className="field" name="q" type="search" aria-label="Search customers" placeholder="Name, email or phone" defaultValue={q} /><button className="btn btn-line">Search</button></form>
      <div className="card overflow-x-auto"><table className="table"><thead><tr><th>Name</th><th>Contact</th><th>Joined</th><th>Orders</th><th className="text-right">Spent</th></tr></thead><tbody>{rows.slice(0, SIZE).map((u) => <tr key={u.id}><td className="font-semibold text-navy">{u.name}</td><td>{u.email}<span className="block text-mute">{u.phone}</span></td><td className="whitespace-nowrap">{day(u.at)}</td><td>{u.n ? <Link className="link" href={`/admin/orders?q=${encodeURIComponent(u.email)}`}>{u.n}</Link> : 0}</td><td className="text-right">{rupees(Number(u.spent ?? 0))}</td></tr>)}</tbody></table>{!rows.length && <p className="p-6">No customers yet.</p>}</div>
      <Pager page={page} more={rows.length > SIZE} href={(n) => `/admin/customers?page=${n}${q ? `&q=${encodeURIComponent(q)}` : ""}`} />
    </>
  );
}
