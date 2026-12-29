import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { currentUser } from "@/lib/auth";
import { getSettings, onlinePaymentReady } from "@/lib/settings";
export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export default async function Checkout() {
  const [u, s] = await Promise.all([currentUser(), getSettings()]);
  return <div className="wrap pt-10"><h1 className="mb-8">Checkout</h1><CheckoutForm signedIn={Boolean(u)} online={onlinePaymentReady()} cod={s.codEnabled === "true"} initial={{ name: u?.name ?? "", email: u?.email ?? "", phone: u?.phone ?? "", ...(u?.address ?? {}) }} /></div>;
}
