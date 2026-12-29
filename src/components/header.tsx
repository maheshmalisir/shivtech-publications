import Image from "next/image";
import Link from "next/link";
import { ChevronDown, FileText, Megaphone, Phone, School, Truck } from "lucide-react";
import { menuSeries } from "@/lib/books";
import { classOf, COMPUTER, SERIES } from "@/lib/catalogue";
import { deliveryNote, getSettings } from "@/lib/settings";
import { HeaderIcons, MobileMenu, NavLink, SearchBox } from "./header-client";

export function Brand({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex shrink-0 items-center gap-2.5 ${className}`}>
      <Image src="/brand/mark.png" alt="" width={72} height={65} className="h-11 w-auto md:h-[3.75rem]" loading="eager" />
      <span className="font-display font-bold leading-[0.98] tracking-tight text-[#0b2a6b]">
        <span className="block text-[1.35rem] md:text-[1.9rem]">Shivtech</span>
        <span className="block text-[0.92rem] font-semibold tracking-normal md:text-[1.2rem]">Publications</span>
      </span>
    </Link>
  );
}

const Drop = ({ href, label, items }: { href: string; label: string; items: { href: string; name: string; color: string; text: string }[] }) => (
  <li className="group/s relative">
    <NavLink href={href}>{label}{items.length > 0 && <ChevronDown size={15} aria-hidden />}</NavLink>
    {items.length > 0 && (
      <ul className="invisible absolute left-0 top-full z-50 w-80 rounded-b-xl border border-line bg-white p-2 opacity-0 shadow-xl transition-opacity group-focus-within/s:visible group-focus-within/s:opacity-100 group-hover/s:visible group-hover/s:opacity-100">
        {items.map((x) => (
          <li key={x.href}><Link href={x.href} className="flex items-center gap-3 rounded-lg px-3 py-1.5 hover:bg-sky">
            <span className="h-9 w-7 shrink-0 rounded-[2px_4px_4px_2px]" style={{ background: x.color }} aria-hidden />
            <span className="font-display font-semibold leading-tight text-navy">{x.name}<span className="block font-sans text-[0.95rem] font-normal text-mute">{x.text}</span></span>
          </Link></li>
        ))}
      </ul>
    )}
  </li>
);

export async function Header() {
  const [s, menu] = await Promise.all([getSettings(), menuSeries()]);
  const strip = "flex items-center gap-1.5 whitespace-nowrap hover:text-sun";
  const inClass = (slug: string) => SERIES.filter((x) => menu.some((m) => m.series === x.slug && classOf(m).slug === slug)).map((x) => ({ href: `/books?class=${slug}&series=${x.slug}`, name: x.name, color: x.color, text: x.line }));
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <div className="bg-blue-deep text-[0.95rem] text-white">
        <div className="wrap flex min-h-9 items-center justify-center gap-6 py-1 lg:justify-start">
          <p className="flex items-center gap-1.5"><Megaphone size={17} className="shrink-0 text-sun" aria-hidden />{s.announcement || deliveryNote(s)}</p>
          <p className="hidden items-center gap-1.5 border-l border-white/40 pl-6 xl:flex"><Truck size={17} aria-hidden />PAN India Delivery</p>
          <Link className={`${strip} hidden border-l border-white/40 pl-6 lg:flex`} href="/bulk-orders"><School size={17} aria-hidden />Bulk Orders for Schools</Link>
          <Link className={`${strip} ml-auto hidden lg:flex`} href="/catalogue"><FileText size={17} aria-hidden />Download Catalogue</Link>
          <Link className={`${strip} hidden lg:flex`} href="/track">Track Order</Link>
          <Link className={`${strip} hidden lg:flex`} href="/contact"><Phone size={16} aria-hidden />Contact Us</Link>
        </div>
      </div>
      <header className="z-40 border-b border-line bg-white max-lg:sticky max-lg:top-0 lg:border-0">
        <div className="wrap flex items-center gap-1 min-[360px]:gap-2 py-2.5 sm:gap-3 lg:gap-8 xl:gap-12">
          <MobileMenu /><Brand />
          <div className="mx-auto hidden w-full max-w-xl md:block"><SearchBox /></div>
          <HeaderIcons />
        </div>
        <div className="wrap pb-3 md:hidden"><SearchBox /></div>
      </header>
      <nav aria-label="Main" className="sticky top-0 z-40 hidden bg-blue-deep text-white lg:block">
        <ul className="wrap flex items-center justify-between">
          <li><NavLink href="/" home>Home</NavLink></li>
          <Drop href="/class/std-10-ssc" label="SSC (Std. 10)" items={inClass("std-10-ssc")} /><Drop href="/class/std-11-science" label="11th Science" items={inClass("std-11-science")} /><Drop href="/class/std-12-science" label="12th Science" items={inClass("std-12-science")} />
          <Drop href={`/series/${COMPUTER}`} label="Computer Books (Std. 1–10)" items={[]} />
          <Drop href="/series" label="Our Series" items={SERIES.map((x) => ({ href: `/series/${x.slug}`, name: x.name, color: x.color, text: x.line }))} />
          <li><NavLink href="/books?sort=newest">New Arrivals</NavLink></li><li><NavLink href="/books?sort=bestselling">Best Sellers</NavLink></li><li><NavLink href="/about">About Us</NavLink></li>
        </ul>
      </nav>
    </>
  );
}
