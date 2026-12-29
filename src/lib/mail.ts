import "server-only";
import nodemailer from "nodemailer";
import type { Order } from "@/db/schema";
import { rupees } from "./format";
import { siteUrl } from "./settings";

/** Never throws: a mail failure must not undo an order. */
export async function sendMail(to: string, subject: string, text: string) {
  if (!process.env.SMTP_HOST) {
    if (process.env.NODE_ENV !== "production") console.log(`[mail not configured] to=${to} subject=${subject}\n${text}`);
    else console.warn(`[mail not configured] "${subject}" was not sent. Set SMTP_HOST to send email.`);
    return;
  }
  try {
    const port = Number(process.env.SMTP_PORT ?? 587);
    await nodemailer.createTransport({
      host: process.env.SMTP_HOST, port, secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    }).sendMail({ from: process.env.MAIL_FROM, to, subject, text });
  } catch (e) {
    console.error("Email failed:", subject, e);
  }
}

export const orderLink = (o: Pick<Order, "number" | "accessKey">) => `${siteUrl()}/order/${o.number}?key=${o.accessKey}`;

export const mailOrderConfirmed = (o: Order) =>
  sendMail(o.email, `Order ${o.number} is confirmed`,
    `Hello ${o.name},\n\nThank you for your order with Shivtech Publications.\n\nOrder: ${o.number}\nTotal: ${rupees(o.total)}${o.paymentMethod === "cod" ? " (pay on delivery)" : " (paid)"}\n\nFollow your order here:\n${orderLink(o)}\n\nShivtech Publications`);
export const mailOrderShipped = (o: Order) =>
  sendMail(o.email, `Order ${o.number} is on its way`,
    `Hello ${o.name},\n\nYour books have been shipped${o.courier ? ` with ${o.courier}` : ""}${o.trackingNo ? `. Tracking number: ${o.trackingNo}` : ""}.\n\nFollow your order here:\n${orderLink(o)}\n\nShivtech Publications`);
