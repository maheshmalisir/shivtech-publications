import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const base = () => process.env.RAZORPAY_API_BASE ?? "https://api.razorpay.com/v1";

async function call<T>(path: string, body?: unknown): Promise<T> {
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const res = await fetch(base() + path, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Razorpay ${path} answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json() as Promise<T>;
}

export type RzpPayment = { id: string; order_id: string; amount: number; currency: string; status: "created" | "authorized" | "captured" | "refunded" | "failed" };

export const createRzpOrder = (amount: number, receipt: string) => call<{ id: string }>("/orders", { amount, currency: "INR", receipt });
export const fetchPayment = (id: string) => call<RzpPayment>(`/payments/${encodeURIComponent(id)}`);
export const capturePayment = (id: string, amount: number) => call<RzpPayment>(`/payments/${encodeURIComponent(id)}/capture`, { amount, currency: "INR" });

function matches(payload: string, secret: string | undefined, signature: string) {
  if (!secret) return false;
  const want = Buffer.from(createHmac("sha256", secret).update(payload).digest("hex"));
  const got = Buffer.from(signature);
  return want.length === got.length && timingSafeEqual(want, got);
}
export const validCheckoutSignature = (orderId: string, paymentId: string, sig: string) => matches(`${orderId}|${paymentId}`, process.env.RAZORPAY_KEY_SECRET, sig);
export const validWebhookSignature = (raw: string, sig: string) => matches(raw, process.env.RAZORPAY_WEBHOOK_SECRET, sig);
