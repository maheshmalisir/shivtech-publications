import { validWebhookSignature } from "@/lib/razorpay";
import { settlePayment } from "@/lib/orders";

/** Confirms orders even if the customer closes the browser after paying. Errors return 500 so Razorpay retries. */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!validWebhookSignature(raw, req.headers.get("x-razorpay-signature") ?? "")) return new Response("Bad signature", { status: 400 });
  const e = JSON.parse(raw) as { event: string; payload?: { payment?: { entity?: { id: string; order_id: string | null } } } };
  const p = e.payload?.payment?.entity;
  if (["payment.captured", "payment.authorized", "order.paid"].includes(e.event) && p?.order_id) await settlePayment(p.order_id, p.id);
  return new Response("ok");
}
