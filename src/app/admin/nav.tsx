"use client";
import { BookOpen, Building2, Images, LayoutDashboard, Package, Settings, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
const ITEMS = [["/admin", "Overview", LayoutDashboard], ["/admin/orders", "Orders", Package], ["/admin/books", "Books and stock", BookOpen], ["/admin/enquiries", "Enquiries", Building2], ["/admin/customers", "Customers", Users], ["/admin/banners", "Banners", Images], ["/admin/settings", "Settings", Settings]] as const;
export function AdminNav() {
  const p = usePathname();
  return <nav aria-label="Admin" className="noscroll overflow-x-auto"><ul className="flex gap-1 px-3 pb-2 lg:block lg:space-y-1">{ITEMS.map(([to, t, I]) => { const on = to === "/admin" ? p === to : p.startsWith(to); return <li key={to}><Link href={to} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 font-semibold ${on ? "bg-navy text-white" : "text-navy hover:bg-sky"}`}><I size={19} aria-hidden />{t}</Link></li>; })}</ul></nav>;
}
