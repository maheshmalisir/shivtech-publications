"use client";
import { confirmPayment, type PayInfo } from "@/app/actions/shop";

type Paid = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type Rzp = new (o: Record<string, unknown>) => { open: () => void };
declare global { interface Window { Razorpay?: Rzp } }

let loading: Promise<void> | undefined;
const load = () => (window.Razorpay ? Promise.resolve() : (loading ??= new Promise<void>((ok, no) => {
  const s = document.createElement("script");
  s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = () => ok(); s.onerror = () => { loading = undefined; s.remove(); no(new Error("Razorpay did not load")); };
  document.head.append(s);
})));

/** Opens Razorpay. Resolves "paid", "checking" (paid but not confirmed yet) or "closed". */
export async function pay(p: PayInfo): Promise<"paid" | "checking" | "closed"> {
  await load();
  return new Promise((done) => {
    new window.Razorpay!({
      key: p.key, order_id: p.orderId, amount: p.amount, currency: "INR", name: "Shivtech Publications", description: `Order ${p.number}`,
      image: `${location.origin}/brand/icon-192.png`, prefill: { name: p.name, email: p.email, contact: `+91${p.phone}` }, theme: { color: "#06408f" },
      handler: async (r: Paid) => done((await confirmPayment(r.razorpay_order_id, r.razorpay_payment_id, r.razorpay_signature).catch(() => ({ ok: false }))).ok ? "paid" : "checking"),
      modal: { confirm_close: true, ondismiss: () => done("closed") },
    }).open();
  });
}
