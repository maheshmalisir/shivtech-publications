import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { moveOrder } from "@/app/actions/admin";
import { Head, Status } from "@/components/admin-ui";
import { ConfirmButton } from "@/components/form";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { dayTime, rupees, STATUS_LABEL } from "@/lib/format";
import { nextStatuses, orderDetail } from "@/lib/orders";
export const metadata: Metadata = { title: "Order" };
export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [o] = /^\d{1,9}$/.test(id) ? await db.select().from(orders).where(eq(orders.id, Number(id))) : [];
  if (!o) notFound();
  const { items, events } = await orderDetail(o, true);
  const next = nextStatuses(o.status);
  const go = (to: string, label: string, cls = "btn", extra?: React.ReactNode) => <form action={moveOrder} className="space-y-3"><input type="hidden" name="id" value={o.id} /><input type="hidden" name="to" value={to} />{extra}<button className={cls}>{label}</button></form>;
  return (
    <>
      <p className="mb-2"><Link className="link" href="/admin/orders">All orders</Link></p>
      <Head title={o.number}><span className="flex gap-2"><Status s={o.status} /><Status s={o.paymentStatus} /></span></Head>
      <div className="grid items-start gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section className="card overflow-x-auto"><table className="table"><thead><tr><th>Book</th><th>Price</th><th>Qty</th><th className="text-right">Amount</th></tr></thead><tbody>{items.map((i) => <tr key={i.id}><td>{i.title}</td><td>{rupees(i.price)}</td><td className="font-semibold text-navy">{i.qty}</td><td className="text-right">{rupees(i.price * i.qty)}</td></tr>)}<tr><td colSpan={3}>Delivery</td><td className="text-right">{rupees(o.shipping)}</td></tr><tr className="font-semibold text-navy"><td colSpan={3}>Total, {STATUS_LABEL[o.paymentMethod].toLowerCase()}</td><td className="text-right">{rupees(o.total)}</td></tr></tbody></table></section>
          <section className="card p-5"><h2 className="!text-xl">History</h2><ol className="mt-3 space-y-2">{events.map((e) => <li key={e.id}>{e.label}{e.internal && <span className="tag ml-2">Team only</span>}<span className="block text-mute">{dayTime(e.createdAt)}</span></li>)}</ol></section>
        </div>
        <div className="space-y-6">
          <section className="card space-y-5 p-5"><h2 className="!text-xl">Next step</h2>
            {o.status === "pending" && <p>Waiting for the customer to pay. The order is cancelled by itself if payment does not arrive.</p>}
            {o.status === "delivered" && <p>This order is complete.</p>}
            {next.includes("packed") && go("packed", "Mark as packed")}
            {next.includes("shipped") && go("shipped", "Mark as shipped", next.includes("packed") ? "btn btn-line" : "btn", <><label className="block"><span className="label">Courier</span><input className="field" name="courier" maxLength={80} /></label><label className="block"><span className="label">Tracking number</span><input className="field" name="trackingNo" maxLength={80} /></label><p className="text-mute">The customer gets an email with these details.</p></>)}
            {next.includes("delivered") && <>{(o.courier || o.trackingNo) && <p>{o.courier} {o.trackingNo}</p>}{go("delivered", o.paymentMethod === "cod" ? "Mark as delivered and paid" : "Mark as delivered")}</>}
            {o.status === "cancelled" && (o.paymentStatus === "paid" ? <><p>The customer paid {rupees(o.total)}. Refund payment <strong className="select-all">{o.rzpPaymentId}</strong> in your Razorpay dashboard, then record it here.</p>{go("refunded", "Record refund as done")}</> : <p>This order was cancelled.</p>)}
            {["confirmed", "packed", "shipped"].includes(o.status) && <form action={moveOrder}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="to" value="cancelled" /><ConfirmButton ask="Cancel this order and return its books to stock?">Cancel order</ConfirmButton></form>}
          </section>
          <section className="card p-5"><h2 className="!text-xl">Deliver to</h2><address className="mt-2 select-text not-italic">{o.name}<br />{o.address.line1}<br />{o.address.line2 && <>{o.address.line2}<br /></>}{o.address.city}, {o.address.state} {o.address.pincode}</address><p className="mt-3"><a className="link" href={`tel:+91${o.phone}`}>{o.phone}</a><br /><a className="link break-all" href={`mailto:${o.email}`}>{o.email}</a></p></section>
        </div>
      </div>
    </>
  );
}
