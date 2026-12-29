import type { Metadata } from "next";
import Link from "next/link";
import { register } from "@/app/actions/account";
import { AuthShell } from "@/components/auth-shell";
import { RegisterFields } from "../login/fields";
export const metadata: Metadata = { title: "Create an account", robots: { index: false } };
export default async function Register({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <AuthShell title="Create an account" pose="globe" intro="Order faster and keep your books in one place."><RegisterFields action={register} next={next} /><p className="mt-6">Already have an account? <Link className="link" href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Log in</Link></p></AuthShell>;
}
