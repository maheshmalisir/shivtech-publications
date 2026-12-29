import type { Metadata } from "next";
import { WishlistView } from "@/components/cart-client";
export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };
export default function Wishlist() { return <div className="wrap pt-10"><h1 className="mb-8">Your wishlist</h1><WishlistView /></div>; }
