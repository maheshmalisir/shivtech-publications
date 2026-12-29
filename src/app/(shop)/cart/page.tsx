import type { Metadata } from "next";
import { CartView } from "@/components/cart-client";
export const metadata: Metadata = { title: "Your cart", robots: { index: false } };
export default function Cart() { return <div className="wrap pt-10"><h1 className="mb-8">Your cart</h1><CartView /></div>; }
