import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { cancelMyOrder, loadOrder } from "@/app/actions/shop";
import { ConfirmButton } from "@/components/form";
import { Shiva } from "@/components/mascot";
import { PayButton } from "@/components/pay-button";
import { dayTime, rupees, STATUS_LABEL } from "@/lib/format";
import { orderDetail } from "@/lib/orders";

export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };
const STEPS = ["confirmed", "packed", "shipped", "delivered"];

export default async function OrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { number } = await params;
  const sp = await searchParams;
  const found = await loadOrder(number, typeof sp.key === "string" ? sp.key : "");
  if (!found) notFound();
  const { order: o, pay } = found;
  const { items, events } = await orderDetail(o);
  const at = STEPS.indexOf(o.status);
  const head = o.status === "cancelled" ? ["This order was cancelled", "think"] : o.status === "pending" ? [sp.checking ? "We are checking your payment" : "Your order is waiting for payment", "secure"]
    : o.status === "delivered" ? ["Delivered. Happy learning!", "books"] : o.status === "shipped" ? ["Your books are on the way", "hero"] : sp.placed ? ["Thank you! Your order is confirmed", "medal"] : ["Your order is confirmed", "backpack"];
  return (
    <div className="wrap max-w-5xl pt-10">
      <div className="flex items-end gap-5 overflow-hidden rounded-[20px] bg-sky px-6 pt-6 md:px-10">
        <div className="grow self-center pb-6"><p className="font-semibold text-blue-deep">Order {o.number}</p><h1 className="mt-1 !text-[clamp(1.6rem,1.2rem+2vw,2.5rem)]">{head[0]}</h1><p className="mt-1">Placed {dayTime(o.createdAt)}</p></div>
        <Shiva pose={head[1]} eager sizes="200px" className="h-32 w-28 shrink-0 md:h-44 md:w-48" />
      </div>
      {o.status === "pending" && (
        <div className="mt-6 rounded-card bg-navy p-6 text-white">
          {sp.checking ? <p>If money has left your account, this page will show “confirmed” in a few minutes. Please do not pay again. <a className="underline" href={`/order/${o.number}?key=${o.accessKey}&checking=1`}>Refresh</a></p>
            : <><p className="mb-4">{sp.payerror ? "The payment window did not open. You have not been charged." : "Your books are held for 45 minutes. Pay now to confirm the order."}</p>{pay && <PayButton info={pay} label={`Pay ${rupees(o.total)}`} />}</>}
        </div>
      )}
      {o.status === "cancelled" && o.paymentStatus === "paid" && <p className="mt-6 rounded-card bg-sun-soft p-4 text-[#5c4100]">Your payment of {rupees(o.total)} will be refunded to the account you paid from.</p>}
      {at >= 0 && (
        <ol className="mt-8 grid grid-cols-4" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === at ? "step" : undefined} className="relative text-center">
              {i > 0 && <span className={`absolute right-1/2 top-4 h-1 w-full ${i <= at ? "bg-green" : "bg-line"}`} aria-hidden />}
              <span className={`relative mx-auto grid size-9 place-items-center rounded-full ${i <= at ? "bg-green text-white" : "bg-white ring-2 ring-inset ring-line"}`}>{i <= at && <Check size={18} strokeWidth={3} aria-hidden />}</span>
              <span className={`mt-2 block text-[0.95rem] sm:text-base ${i <= at ? "font-semibold text-navy" : "text-mute"}`}>{STATUS_LABEL[s]}<span className="sr-only">{i <= at ? ", done" : ", not yet"}</span></span>
            </li>
          ))}
        </ol>
      )}
      {o.trackingNo && <p className="mt-6 rounded-card bg-paper p-4">{o.courier && <>Courier: <strong className="font-semibold text-navy">{o.courier}</strong>. </>}Tracking number: <strong className="select-all font-semibold text-navy">{o.trackingNo}</strong></p>}
      <div className="mt-8 grid gap-8 md:grid-cols-[1.4fr_1fr]">
        <section><h2 className="!text-xl">Books</h2>
          <ul className="mt-2 divide-y divide-line">{items.map((i) => <li key={i.id} className="flex justify-between gap-4 py-3"><span>{i.title}<span className="block text-mute">{rupees(i.price)} × {i.qty}</span></span><span className="font-semibold text-navy tabular-nums">{rupees(i.price * i.qty)}</span></li>)}</ul>
          <dl className="space-y-1 border-t border-line pt-3"><div className="flex justify-between"><dt>Delivery</dt><dd>{o.shipping ? rupees(o.shipping) : "Included"}</dd></div><div className="flex justify-between font-display text-xl font-bold text-navy"><dt>Total</dt><dd>{rupees(o.total)}</dd></div><div className="flex justify-between"><dt>{STATUS_LABEL[o.paymentMethod]}</dt><dd>{o.paymentMethod === "cod" && o.paymentStatus === "unpaid" ? "Pay on delivery" : STATUS_LABEL[o.paymentStatus]}</dd></div></dl>
        </section>
        <div className="space-y-7">
          <section><h2 className="!text-xl">Delivering to</h2><address className="mt-2 not-italic">{o.name}<br />{o.address.line1}<br />{o.address.line2 && <>{o.address.line2}<br /></>}{o.address.city}, {o.address.state} {o.address.pincode}<br />{o.phone}</address></section>
          <section><h2 className="!text-xl">History</h2><ol className="mt-2 space-y-2">{events.map((e) => <li key={e.id} className="leading-snug">{e.label}<span className="block text-[0.95rem] text-mute">{dayTime(e.createdAt)}</span></li>)}</ol></section>
          {["pending", "confirmed"].includes(o.status) && <form action={cancelMyOrder}><input type="hidden" name="number" value={o.number} /><input type="hidden" name="key" value={o.accessKey} /><ConfirmButton ask="Cancel this order?">Cancel order</ConfirmButton></form>}
          <p>Need help? <Link className="link" href="/contact">Contact us</Link> with your order number.</p>
        </div>
      </div>
    </div>
  );
}
