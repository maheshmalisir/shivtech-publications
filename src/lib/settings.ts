import "server-only";
import { cache } from "react";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { rupees } from "./format";

export const DEFAULTS = {
  shippingFee: "0", // paise. 0 means delivery is included in book prices
  freeShippingAbove: "0", // paise. 0 means the fee applies to every order
  codEnabled: "true",
  contactPhone: "",
  contactWhatsapp: "",
  contactEmail: "",
  contactAddress: "",
  // Full page addresses. Blank ones are hidden in the footer.
  socialFacebook: "",
  socialInstagram: "",
  socialYoutube: "",
  socialX: "",
  announcement: "New books for 2026–27 now available!",
  // Portal sign-in pages. Blank shows "Coming soon".
  portalClasses: "",
  portalSchools: "",
  portalStudents: "",
  portalParents: "",
};
export type Settings = typeof DEFAULTS;

export const getSettings = cache(async (): Promise<Settings> => {
  const rows = await db.select().from(settings);
  return { ...DEFAULTS, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) };
});

export const shippingFor = (subtotal: number, s: Settings) => {
  const free = Number(s.freeShippingAbove);
  return subtotal === 0 || (free > 0 && subtotal >= free) ? 0 : Number(s.shippingFee);
};
/** One sentence about delivery, matching the current settings. */
export function deliveryNote(s: Settings) {
  const fee = Number(s.shippingFee), free = Number(s.freeShippingAbove);
  if (!fee) return "Delivery is included in the price";
  return free > 0 ? `Free delivery on orders of ${rupees(free)} and above` : `Delivery ${rupees(fee)} for each order`;
}
/** wa.me link; a plain 10-digit number is taken as Indian. */
export function whatsappLink(s: Settings) {
  const n = s.contactWhatsapp.replace(/\D/g, "");
  return n && `https://wa.me/${n.length === 10 ? `91${n}` : n}`;
}
export const onlinePaymentReady = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
export const siteUrl = () => (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
