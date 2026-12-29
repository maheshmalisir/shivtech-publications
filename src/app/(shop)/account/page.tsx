import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { logout, saveProfile } from "@/app/actions/account";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { currentUser } from "@/lib/auth";
import { day, rupees, STATUS_LABEL } from "@/lib/format";
import { ProfileForm } from "./profile-form";
export const metadata: Metadata = { title: "Your account", robots: { index: false } };
export default async function Account() {
  const u = await currentUser();
  if (!u) redirect("/login");
  const list = await db.select().from(orders).where(eq(orders.userId, u.id)).orderBy(desc(orders.id)).limit(100);
  return (
    <div className="wrap pt-10">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><h1>Hello, {u.name.split(" ")[0]}</h1><p className="mt-1 text-lg">{u.email}</p></div>
        <div className="flex gap-3">{u.role === "admin" && <Link className="btn" href="/admin">Open admin</Link>}<form action={logout}><button className="btn btn-line">Log out</button></form></div></div>
      <div className="mt-10 grid items-start gap-12 lg:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="orders"><h2 id="orders" className="!text-2xl">Your orders</h2>
          {list.length ? <ul className="mt-4 space-y-3">{list.map((o) => <li key={o.id}><Link href={`/order/${o.number}`} className="card flex flex-wrap items-center justify-between gap-3 p-4 hover:border-blue"><span><strong className="font-display text-lg text-navy">{o.number}</strong><span className="block text-mute">{day(o.createdAt)}</span></span><span className="tag">{STATUS_LABEL[o.status]}</span><span className="font-display text-lg font-semibold text-navy">{rupees(o.total)}</span></Link></li>)}</ul>
            : <p className="mt-3">You have no orders yet. <Link className="link" href="/books">Find your first book</Link>.</p>}
        </section>
        <section aria-labelledby="details"><h2 id="details" className="mb-4 !text-2xl">Your details</h2><ProfileForm action={saveProfile} v={{ name: u.name, phone: u.phone, line1: u.address?.line1 ?? "", line2: u.address?.line2 ?? "", city: u.address?.city ?? "", state: u.address?.state ?? "Maharashtra", pincode: u.address?.pincode ?? "" }} /></section>
      </div>
    </div>
  );
}
