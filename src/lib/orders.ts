import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import { and, asc, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { db, transact, type Tx } from "@/db";
import { books, orderEvents, orderItems, orders, type Address, type Order } from "@/db/schema";
import { mailOrderConfirmed, mailOrderShipped } from "./mail";
import { capturePayment, createRzpOrder, fetchPayment } from "./razorpay";
import { getSettings, shippingFor } from "./settings";

export type CartLine = { id: number; qty: number };
const HOLD_MINUTES = 45;
export const MAX_QTY = 50;

/** A message that is safe to show to the customer. */
export class OrderError extends Error {}

/** Current prices and stock for a cart. The browser only ever sends ids and quantities. */
export async function priceCart(lines: CartLine[]) {
  const s = await getSettings();
  const ids = [...new Set(lines.map((l) => l.id))];
  const rows = ids.length ? await db.select().from(books).where(and(inArray(books.id, ids), eq(books.active, true), eq(books.comingSoon, false))) : [];
  const items = lines.flatMap((l) => {
    const b = rows.find((r) => r.id === l.id);
    return b ? [{ book: b, qty: l.qty }] : [];
  });
  const subtotal = items.reduce((n, i) => n + i.book.price * i.qty, 0);
  const mrp = items.reduce((n, i) => n + i.book.mrp * i.qty, 0);
  const shipping = shippingFor(subtotal, s);
  return { items, subtotal, saved: mrp - subtotal, shipping, total: subtotal + shipping, freeAbove: Number(s.shippingFee) ? Number(s.freeShippingAbove) : 0 };
}

const log = (tx: Tx, orderId: number, label: string, internal = false) => tx.insert(orderEvents).values({ orderId, label, internal });

/** Takes stock for every line or throws. Books are locked in id order so two orders cannot deadlock. */
async function takeStock(tx: Tx, lines: { id: number; qty: number; title: string }[]) {
  for (const l of [...lines].sort((a, b) => a.id - b.id)) {
    const [hit] = await tx.update(books).set({ stock: sql`${books.stock} - ${l.qty}` })
      .where(and(eq(books.id, l.id), gte(books.stock, l.qty)));
    if (!hit.affectedRows) throw new OrderError(`"${l.title}" does not have ${l.qty} in stock. Please change the quantity in your cart.`);
  }
}

async function returnStock(tx: Tx, orderId: number) {
  const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId)).orderBy(asc(orderItems.bookId));
  for (const i of items) if (i.bookId) await tx.update(books).set({ stock: sql`${books.stock} + ${i.qty}` }).where(eq(books.id, i.bookId));
}

const lock = async (tx: Tx, id: number) => (await tx.select().from(orders).where(eq(orders.id, id)).for("update"))[0] as Order | undefined;
const reread = async (tx: Tx, id: number) => (await tx.select().from(orders).where(eq(orders.id, id)))[0];

export async function placeOrder(input: {
  lines: CartLine[]; expectedTotal: number; userId: number | null; name: string; email: string; phone: string; address: Address; method: "razorpay" | "cod";
}) {
  await releaseExpired();
  const cart = await priceCart(input.lines);
  if (!cart.items.length || cart.items.length !== input.lines.length) throw new OrderError("A book in your cart is no longer available. Please review your cart.");
  if (cart.total !== input.expectedTotal) throw new OrderError("A price changed while you were checking out. Please review the new total and try again.");

  const order = await transact(async (tx) => {
    await takeStock(tx, cart.items.map((i) => ({ id: i.book.id, qty: i.qty, title: i.book.title })));
    const ymd = new Date().toISOString().slice(2, 10).replaceAll("-", "");
    const [made] = await tx.insert(orders).values({
      number: `ST${ymd}${randomInt(100000, 1000000)}`, accessKey: randomBytes(16).toString("base64url"),
      userId: input.userId, name: input.name, email: input.email, phone: input.phone, address: input.address,
      subtotal: cart.subtotal, shipping: cart.shipping, total: cart.total,
      paymentMethod: input.method, status: input.method === "cod" ? "confirmed" : "pending",
    });
    const o = await reread(tx, made.insertId);
    await tx.insert(orderItems).values(cart.items.map((i) => ({ orderId: o.id, bookId: i.book.id, title: i.book.title, price: i.book.price, qty: i.qty })));
    await log(tx, o.id, input.method === "cod" ? "Order confirmed. Pay when your books arrive." : "Order placed, waiting for payment");
    return o;
  });

  if (input.method === "cod") {
    await mailOrderConfirmed(order);
    return order;
  }
  try {
    const rzp = await createRzpOrder(order.total, order.number);
    await db.update(orders).set({ rzpOrderId: rzp.id }).where(eq(orders.id, order.id));
    return { ...order, rzpOrderId: rzp.id };
  } catch (e) {
    console.error(e);
    await cancelOrder(order.id, "Online payment could not be started");
    throw new OrderError("Online payment is not responding right now. You have not been charged. Please try again in a few minutes.");
  }
}

/** Checks the payment with Razorpay itself, then settles. Safe to call twice (browser return and webhook). */
export async function settlePayment(rzpOrderId: string, paymentId: string) {
  const [found] = await db.select().from(orders).where(eq(orders.rzpOrderId, rzpOrderId));
  if (!found) return null;
  if (found.paymentStatus !== "unpaid") return found;
  let p = await fetchPayment(paymentId);
  if (p.order_id !== rzpOrderId || p.amount !== found.total || p.currency !== "INR") throw new Error(`Payment ${paymentId} does not match order ${found.number}`);
  if (p.status === "authorized") {
    // The webhook can capture at the same moment, so on failure look at the payment again.
    p = await capturePayment(paymentId, found.total).catch(() => fetchPayment(paymentId));
  }
  if (p.status !== "captured") return found;

  const { order, fresh } = await transact(async (tx) => {
    const o = (await lock(tx, found.id))!;
    if (o.paymentStatus !== "unpaid") return { order: o, fresh: false };
    let stockHeld = o.stockHeld;
    if (!stockHeld) {
      // Paid after the hold ran out: take the stock again if it is still there.
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, o.id));
      try {
        await tx.transaction((sp) => takeStock(sp, items.map((i) => ({ id: i.bookId ?? 0, qty: i.qty, title: i.title }))));
        stockHeld = true;
      } catch (e) {
        if (!(e instanceof OrderError)) throw e;
        await log(tx, o.id, "Paid after the stock hold ended and stock is short. Restock or refund.", true);
      }
    }
    await tx.update(orders).set({ paymentStatus: "paid", status: "confirmed", rzpPaymentId: paymentId, stockHeld }).where(eq(orders.id, o.id));
    await log(tx, o.id, "Payment received. Order confirmed.");
    return { order: await reread(tx, o.id), fresh: true };
  });
  if (fresh) await mailOrderConfirmed(order);
  return order;
}

export async function cancelOrder(id: number, label = "Order cancelled") {
  await transact(async (tx) => {
    const o = await lock(tx, id);
    if (!o || o.status === "cancelled" || o.status === "delivered") return;
    if (o.stockHeld) await returnStock(tx, id);
    await tx.update(orders).set({ status: "cancelled", stockHeld: false }).where(eq(orders.id, id));
    await log(tx, id, label);
  });
}

/** Unpaid online orders give their stock back after the hold. Runs on checkout and when the admin opens. */
export async function releaseExpired() {
  const old = await db.select({ id: orders.id }).from(orders)
    .where(and(eq(orders.status, "pending"), eq(orders.paymentStatus, "unpaid"), lt(orders.createdAt, new Date(Date.now() - HOLD_MINUTES * 60e3)))).limit(100);
  for (const o of old) await transact(async (tx) => {
    const now = await lock(tx, o.id);
    if (now?.status !== "pending") return;
    if (now.stockHeld) await returnStock(tx, o.id);
    await tx.update(orders).set({ status: "cancelled", stockHeld: false }).where(eq(orders.id, o.id));
    await log(tx, o.id, "Payment was not completed in time, so the order was cancelled");
  });
}

const NEXT: Record<string, string[]> = { confirmed: ["packed", "shipped"], packed: ["shipped"], shipped: ["delivered"] };
export const nextStatuses = (s: string) => NEXT[s] ?? [];

export async function advanceOrder(id: number, to: "packed" | "shipped" | "delivered", courier: string, trackingNo: string) {
  const order = await transact(async (tx) => {
    const o = await lock(tx, id);
    if (!o || !nextStatuses(o.status).includes(to)) return null;
    await tx.update(orders).set({
      status: to,
      ...(to === "shipped" ? { courier, trackingNo } : {}),
      ...(to === "delivered" && o.paymentMethod === "cod" ? { paymentStatus: "paid" as const } : {}),
    }).where(eq(orders.id, id));
    await log(tx, id, to === "packed" ? "Your books are packed" : to === "shipped" ? `Shipped${courier ? ` with ${courier}` : ""}${trackingNo ? `, tracking no. ${trackingNo}` : ""}` : "Delivered");
    return reread(tx, id);
  });
  if (order?.status === "shipped") await mailOrderShipped(order);
}
export async function markRefunded(id: number) {
  await transact(async (tx) => {
    const o = await lock(tx, id);
    if (o?.paymentStatus !== "paid" || o.status !== "cancelled") return;
    await tx.update(orders).set({ paymentStatus: "refunded" }).where(eq(orders.id, id));
    await log(tx, id, "Refund issued");
  });
}

export async function orderDetail(o: Order, internal = false) {
  const [items, events] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, o.id)),
    db.select().from(orderEvents).where(internal ? eq(orderEvents.orderId, o.id) : and(eq(orderEvents.orderId, o.id), eq(orderEvents.internal, false))).orderBy(asc(orderEvents.id)),
  ]);
  return { items, events };
}
