"use server";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { enquiries, orders, users, type Order } from "@/db/schema";
import { allow, currentUser } from "@/lib/auth";
import { CLASSES, SERIES } from "@/lib/catalogue";
import { sendMail } from "@/lib/mail";
import { cancelOrder, MAX_QTY, OrderError, placeOrder, settlePayment } from "@/lib/orders";
import { validCheckoutSignature } from "@/lib/razorpay";
import { getSettings, onlinePaymentReady } from "@/lib/settings";
import { address, email, optional, parseForm, phone, text, type FormState } from "@/lib/validate";

const ip = async () => (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";

export type PayInfo = { key: string; orderId: string; amount: number; name: string; email: string; phone: string; number: string; href: string };
export type CheckoutState = FormState & { placed?: { href: string; pay?: PayInfo } };
const hrefOf = (o: Order) => `/order/${o.number}?key=${o.accessKey}`;
const payInfo = (o: Order): PayInfo => ({ key: process.env.RAZORPAY_KEY_ID!, orderId: o.rzpOrderId!, amount: o.total, name: o.name, email: o.email, phone: o.phone, number: o.number, href: hrefOf(o) });

const Checkout = z.object({
  name: text("your full name", 100, 2), email, phone, method: z.enum(["razorpay", "cod"], { error: "Choose how to pay" }),
  total: z.coerce.number().int().min(0),
  lines: z.string().max(10000).transform((s, ctx) => { try { return JSON.parse(s) as unknown; } catch { ctx.addIssue("Your cart could not be read"); return z.NEVER; } })
    .pipe(z.array(z.object({ id: z.number().int().positive().max(2147483647), qty: z.number().int().min(1).max(MAX_QTY) })).min(1, "Your cart is empty").max(100)
      .refine((l) => new Set(l.map((x) => x.id)).size === l.length, "Your cart lists a book twice")),
}).extend(address.shape);

export async function checkout(_: CheckoutState, form: FormData): Promise<CheckoutState> {
  const { data, fail } = parseForm(Checkout, form);
  if (fail) return fail.errors?.lines ? { ...fail, message: fail.errors.lines } : fail;
  const values = Object.fromEntries([...form.entries()].filter(([k, v]) => typeof v === "string" && !k.startsWith("$"))) as Record<string, string>;
  if (!(await allow(`checkout:${await ip()}`, 30, 60))) return { message: "Too many orders from this connection. Please try again later.", values };
  const s = await getSettings();
  if (data.method === "cod" ? s.codEnabled !== "true" : !onlinePaymentReady()) return { message: "That payment method is not available. Please choose another.", values };
  const user = await currentUser();
  const addr = { line1: data.line1, line2: data.line2, city: data.city, state: data.state, pincode: data.pincode };
  try {
    const o = await placeOrder({ lines: data.lines, expectedTotal: data.total, userId: user?.id ?? null, name: data.name, email: data.email, phone: data.phone, address: addr, method: data.method });
    if (user && !user.address) await db.update(users).set({ address: addr }).where(eq(users.id, user.id));
    return { ok: true, placed: { href: hrefOf(o), pay: o.rzpOrderId ? payInfo(o) : undefined } };
  } catch (e) {
    if (e instanceof OrderError) return { message: e.message, values };
    console.error("Checkout failed", e);
    return { message: "We could not place your order. You have not been charged. Please try again.", values };
  }
}

/** Called by the browser after Razorpay succeeds. The webhook does the same job if this never arrives. */
export async function confirmPayment(orderId: string, paymentId: string, signature: string) {
  if (![orderId, paymentId, signature].every((x) => typeof x === "string" && x.length < 300) || !validCheckoutSignature(orderId, paymentId, signature)) return { ok: false };
  try { return { ok: (await settlePayment(orderId, paymentId))?.paymentStatus === "paid" }; } catch (e) { console.error("Settle failed", e); return { ok: false }; }
}

/** The order, if the visitor owns it or holds its private key. */
async function readable(number: string, key: string) {
  const [o] = await db.select().from(orders).where(eq(orders.number, String(number)));
  if (!o) return null;
  if (key && o.accessKey === key) return o;
  const u = await currentUser();
  return u && (u.id === o.userId || u.role === "admin") ? o : null;
}
export async function loadOrder(number: string, key: string) {
  const o = await readable(number, key);
  return o ? { order: o, pay: o.status === "pending" && o.rzpOrderId && onlinePaymentReady() ? payInfo(o) : null } : null;
}
export async function cancelMyOrder(form: FormData) {
  const o = await readable(String(form.get("number")), String(form.get("key") ?? ""));
  if (o && ["pending", "confirmed"].includes(o.status)) await cancelOrder(o.id, "Cancelled by customer");
  refresh();
}

export async function trackOrder(_: FormState, form: FormData): Promise<FormState> {
  const { data, fail } = parseForm(z.object({ number: text("your order number", 20, 5).transform((s) => s.toUpperCase()), phone }), form);
  if (fail) return fail;
  const values = { number: data.number, phone: data.phone };
  if (!(await allow(`track:${await ip()}`, 30, 15)) || !(await allow(`track:${data.number}`, 10, 15))) return { message: "Too many tries. Please wait 15 minutes.", values };
  const [o] = await db.select().from(orders).where(and(eq(orders.number, data.number), eq(orders.phone, data.phone)));
  if (!o) return { message: "We could not find that order. Check the number in your confirmation, and use the mobile number from the order.", values };
  redirect(hrefOf(o));
}

export async function sendEnquiry(_: FormState, form: FormData): Promise<FormState> {
  if (form.get("website")) return { ok: true }; // hidden field that only bots fill in
  const bulk = form.get("kind") === "bulk";
  const base = z.object({ name: text("your name", 100, 2), email });
  const schema = bulk
    ? base.extend({ phone, organisation: text("the school or organisation name", 200, 2), orgType: text("the type of organisation", 60), city: text("the city or town", 80, 2), copies: z.coerce.number({ error: "Enter a number" }).int("Enter a whole number").min(1, "Enter the approximate number of copies").max(1000000), message: optional(3000) })
    : base.extend({ phone: z.union([z.literal(""), phone]).default(""), message: text("your message", 3000, 5) });
  const { data, fail } = parseForm(schema, form);
  if (fail) return fail;
  if (!(await allow(`enquiry:${await ip()}`, 10, 60))) return { message: "Too many messages from this connection. Please try again later." };
  const known = [...CLASSES.map((c) => c.name), ...SERIES.map((s) => s.name)];
  await db.insert(enquiries).values({ ...data, kind: bulk ? "bulk" : "contact", interests: form.getAll("interests").map(String).filter((i) => known.includes(i)) });
  const to = (await getSettings()).contactEmail;
  if (to) await sendMail(to, bulk ? "New bulk order enquiry" : "New message from the website", `${data.name}\n${data.email}\n\nOpen the admin to read and reply.`);
  return { ok: true };
}
