import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { TrackForm } from "@/components/enquiry-forms";
export const metadata: Metadata = { title: "Track your order", description: "Check where your Shivtech Publications order is.", alternates: { canonical: "/track" } };
export default function Track() { return <AuthShell title="Track your order" pose="observe" intro="Your order number is in your confirmation."><TrackForm /></AuthShell>; }
