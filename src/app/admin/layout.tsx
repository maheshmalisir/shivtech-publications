import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { logout } from "@/app/actions/account";
import { requireAdmin } from "@/lib/auth";
import { AdminNav } from "./nav";
export const metadata: Metadata = { title: { default: "Admin", template: "%s | Shivtech admin" }, robots: { index: false, follow: false } };
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await requireAdmin();
  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[14.5rem_1fr]">
      <header className="border-b border-line bg-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-b-0 lg:border-r">
        <Link href="/admin" className="flex items-center gap-2.5 px-5 py-3 font-display text-xl font-bold text-navy lg:py-5"><Image src="/brand/mark.png" alt="" width={48} height={43} className="h-9 w-auto" />Shivtech admin</Link>
        <AdminNav />
        <div className="hidden border-t border-line p-5 lg:mt-auto lg:block"><p className="truncate font-semibold text-navy">{u.name}</p><div className="mt-1 flex gap-4"><Link className="link" href="/">View store</Link><form action={logout}><button className="link">Log out</button></form></div></div>
      </header>
      <main className="min-w-0 p-4 sm:p-6 lg:p-9">{children}</main>
    </div>
  );
}
