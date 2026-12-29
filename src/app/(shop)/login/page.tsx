import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { login } from "@/app/actions/account";
import { AuthShell } from "@/components/auth-shell";
import { currentUser } from "@/lib/auth";
import { safeNext } from "@/lib/validate";
import { LoginFields } from "./fields";
export const metadata: Metadata = { title: "Log in", robots: { index: false } };
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const u = await currentUser();
  if (u && !(next?.startsWith("/admin") && u.role !== "admin")) redirect(next ? safeNext(next) : u.role === "admin" ? "/admin" : "/account");
  return (
    <AuthShell title="Log in" pose="backpack" intro="See your orders, wishlist and saved address.">
      <LoginFields action={login} next={next} />
      <p className="mt-6">New here? <Link className="link" href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Create an account</Link></p>
    </AuthShell>
  );
}
