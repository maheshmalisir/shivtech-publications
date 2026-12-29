import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { CLASSES, SERIES } from "@/lib/catalogue";
import { deliveryNote, getSettings } from "@/lib/settings";
import { HeaderIcons, MobileMenu, SearchBox } from "./header-client";

export function Brand({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex shrink-0 items-center gap-2.5 ${className}`}>
      <Image src="/brand/mark.png" alt="" width={60} height={54} className="h-11 w-auto md:h-[3.25rem]" loading="eager" />
      <span className="font-display font-bold leading-[0.95] tracking-tight text-navy">
        <span className="block text-[1.35rem] md:text-[1.6rem]">Shivtech</span>
        <span className="block text-[0.92rem] font-semibold tracking-normal md:text-[1.05rem]">Publications</span>
      </span>
    </Link>
  );
}

export async function Header() {
  const s = await getSettings();
  const notice = s.announcement || deliveryNote(s);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <div className="bg-navy text-[0.95rem] text-white">
        <div className="wrap flex min-h-9 items-center justify-center gap-6 py-1 md:justify-between">
          <p className="text-center">{notice}</p>
          <nav aria-label="Help" className="hidden gap-6 md:flex">
            <Link className="hover:text-sun" href="/track">Track order</Link>
            <Link className="hover:text-sun" href="/bulk-orders">School and bulk orders</Link>
            <Link className="hover:text-sun" href="/contact">Contact</Link>
          </nav>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="wrap flex items-center gap-3 py-2.5 md:gap-8">
          <MobileMenu />
          <Brand />
          <div className="hidden grow md:block"><SearchBox /></div>
          <HeaderIcons />
        </div>
        <div className="wrap pb-3 md:hidden"><SearchBox /></div>
        <nav aria-label="Main" className="wrap hidden md:block">
          <ul className="flex items-center gap-1 pb-1.5 font-display text-[1.0625rem] font-semibold text-navy [&_a]:rounded-lg [&_a]:px-3 [&_a]:py-1.5 [&_a:hover]:bg-sky [&>li:first-child>a]:-ml-3">
            <li><Link href="/books" className="block">All books</Link></li>
            {CLASSES.map((c) => <li key={c.slug}><Link href={c.series ? `/series/${c.series}` : `/class/${c.slug}`} className="block whitespace-nowrap">{c.series ? "Computer Books" : c.name}</Link></li>)}
            <li className="group/s relative">
              <Link href="/series" className="flex items-center gap-1">Our series <ChevronDown size={16} aria-hidden /></Link>
              <ul className="invisible absolute left-0 top-full w-80 rounded-xl border border-line bg-white p-2 opacity-0 shadow-xl transition-opacity group-focus-within/s:visible group-focus-within/s:opacity-100 group-hover/s:visible group-hover/s:opacity-100">
                {SERIES.filter((x) => x.group === "board").map((x) => (
                  <li key={x.slug}><Link href={`/series/${x.slug}`} className="flex items-center gap-3">
                    <span className="h-10 w-7 shrink-0 rounded-[2px_4px_4px_2px]" style={{ background: x.color }} aria-hidden />
                    <span className="leading-tight">{x.name}<span className="block font-sans text-[0.95rem] font-normal text-mute">{x.line}</span></span>
                  </Link></li>
                ))}
              </ul>
            </li>
            <li className="group/s relative">
              <Link href="/books?exam=NEET&exam=JEE&exam=MHT-CET" className="flex items-center gap-1 whitespace-nowrap">Entrance exams <ChevronDown size={16} aria-hidden /></Link>
              <ul className="invisible absolute left-0 top-full w-80 rounded-xl border border-line bg-white p-2 opacity-0 shadow-xl transition-opacity group-focus-within/s:visible group-focus-within/s:opacity-100 group-hover/s:visible group-hover/s:opacity-100">
                {SERIES.filter((x) => x.group === "entrance").map((x) => (
                  <li key={x.slug}><Link href={`/series/${x.slug}`} className="flex items-center gap-3">
                    <span className="h-10 w-7 shrink-0 rounded-[2px_4px_4px_2px]" style={{ background: x.color }} aria-hidden />
                    <span className="leading-tight">{x.line.split(" ")[0]}<span className="block font-sans text-[0.95rem] font-normal text-mute">{x.name} series</span></span>
                  </Link></li>
                ))}
              </ul>
            </li>
            <li className="ml-auto"><Link href="/bulk-orders" className="block text-blue-deep">For schools</Link></li>
          </ul>
        </nav>
      </header>
    </>
  );
}
