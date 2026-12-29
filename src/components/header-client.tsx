"use client";
import { Heart, Home, Menu, Search, ShoppingCart, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { CLASSES, SERIES } from "@/lib/catalogue";
import { useStore } from "./store";

type Hit = { slug: string; title: string; price: string; color: string };

export function SearchBox() {
  const router = useRouter();
  const path = usePathname();
  const id = useId();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);
  const ctl = useRef<AbortController>(undefined);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);

  const type = (v: string) => {
    setQ(v); setAt(-1); setOpen(true);
    clearTimeout(wait.current); ctl.current?.abort();
    if (v.trim().length < 2) return setHits([]);
    wait.current = setTimeout(async () => {
      ctl.current = new AbortController();
      try { setHits(await (await fetch(`/api/search?q=${encodeURIComponent(v)}`, { signal: ctl.current.signal })).json()); } catch {}
    }, 180);
  };
  const go = (href: string) => { setOpen(false); clearTimeout(wait.current); ctl.current?.abort(); router.push(href); };
  const show = open && hits.length > 0;

  return (
    <form role="search" action="/books" className="relative" key={path}
      onSubmit={(e) => { e.preventDefault(); go(at >= 0 ? `/books/${hits[at].slug}` : `/books${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <label htmlFor={id} className="sr-only">Search books</label>
      <input id={id} name="q" type="search" autoComplete="off" value={q} placeholder="Search by standard, subject or series" className="field !rounded-xl !bg-paper !pr-16"
        role="combobox" aria-expanded={show} aria-controls={`${id}-l`} aria-activedescendant={at >= 0 ? `${id}-${at}` : undefined}
        onChange={(e) => type(e.target.value)} onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
          if (!show) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setAt((at + 1) % hits.length); }
          if (e.key === "ArrowUp") { e.preventDefault(); setAt((at <= 0 ? hits.length : at) - 1); }
        }} />
      <button className="absolute inset-y-0 right-0 grid w-14 place-items-center rounded-r-xl bg-blue-deep text-white hover:bg-blue" aria-label="Search"><Search size={20} strokeWidth={2.4} aria-hidden /></button>
      {show && (
        <ul id={`${id}-l`} role="listbox" aria-label="Matching books" className="absolute inset-x-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-line bg-white p-1.5 shadow-xl">
          {hits.map((h, i) => (
            <li key={h.slug} id={`${id}-${i}`} role="option" aria-selected={i === at} onMouseDown={(e) => { e.preventDefault(); go(`/books/${h.slug}`); }} onMouseEnter={() => setAt(i)}
              className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 ${i === at ? "bg-sky" : ""}`}>
              <span className="h-8 w-6 shrink-0 rounded-[2px_3px_3px_2px]" style={{ background: h.color }} aria-hidden />
              <span className="grow leading-snug text-navy">{h.title}</span><span className="font-semibold text-navy">{h.price}</span>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

export function NavLink({ href, home, children }: { href: string; home?: boolean; children: React.ReactNode }) {
  const path = usePathname();
  const on = home ? path === "/" : !href.includes("?") && path.startsWith(href);
  return <Link href={href} aria-current={on ? "page" : undefined} className={`relative flex min-h-11 items-center gap-1 whitespace-nowrap px-1 font-display text-[0.88rem] xl:text-[0.98rem] font-semibold hover:text-sun xl:px-2.5 ${on ? "after:absolute after:inset-x-1 after:bottom-1 after:h-1 after:rounded after:bg-sun" : ""}`}>{home && <Home size={18} aria-hidden />}{children}</Link>;
}

const Badge = ({ n, always }: { n: number; always?: boolean }) => (n || always ? <span className="absolute -right-2.5 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-red px-1 text-[0.8rem] font-semibold leading-none text-white">{n > 99 ? "99+" : n}</span> : null);

export function HeaderIcons() {
  const { count, wishlist, me } = useStore();
  const c = "grid min-h-11 min-w-9 sm:min-w-11 place-items-center content-center gap-0.5 rounded-lg px-1 sm:px-1.5 text-navy hover:text-blue";
  const t = "hidden whitespace-nowrap text-[0.95rem] font-semibold leading-none lg:block";
  return (
    <div className="ml-auto flex shrink-0 items-center lg:ml-0 lg:gap-2 xl:gap-4">
      <Link href={me ? (me.role === "admin" ? "/admin" : "/account") : "/login"} className={c} aria-label={me ? `Account, signed in as ${me.name}` : "Login or register"}><User size={25} strokeWidth={1.8} aria-hidden /><span className={`${t} max-w-28 truncate`}>{me ? me.name.split(" ")[0] : "Login / Register"}</span></Link>
      <Link href="/wishlist" className={c} aria-label={`Wishlist, ${wishlist.length} saved`}><span className="relative"><Heart size={25} strokeWidth={1.8} aria-hidden /><Badge n={wishlist.length} /></span><span className={t}>Wishlist</span></Link>
      <Link href="/cart" className={c} aria-label={`Cart, ${count} ${count === 1 ? "book" : "books"}`}><span className="relative"><ShoppingCart size={25} strokeWidth={1.8} aria-hidden /><Badge n={count} always /></span><span className={t}>Cart</span></Link>
    </div>
  );
}

export function MobileMenu() {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  useEffect(() => { ref.current?.close(); }, [path]);
  const row = "block rounded-lg px-3 py-2.5 font-display text-lg font-semibold text-navy hover:bg-sky";
  return (
    <div className="-ml-2 lg:hidden">
      <button type="button" className="grid size-11 place-items-center rounded-lg text-navy" aria-label="Open menu" onClick={() => ref.current?.showModal()}><Menu size={24} aria-hidden /></button>
      <dialog ref={ref} aria-label="Menu" className="m-0 h-dvh max-h-none w-[86vw] max-w-sm overflow-y-auto bg-white p-4" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div className="mb-2 flex items-center justify-between"><span className="px-3 font-display text-xl font-bold text-navy">Menu</span>
          <button type="button" className="grid size-11 place-items-center" aria-label="Close menu" onClick={() => ref.current?.close()}><X size={24} aria-hidden /></button></div>
        <nav aria-label="Mobile">
          <Link href="/books" className={row}>All books</Link><Link href="/books?sort=bestselling" className={row}>Best sellers</Link><Link href="/books?sort=newest" className={row}>New arrivals</Link>
          {CLASSES.map((c) => <Link key={c.slug} href={c.series ? `/series/${c.series}` : `/class/${c.slug}`} className={row}>{c.name}</Link>)}
          <p className="mt-4 border-t border-line px-3 pb-1 pt-4 text-mute">Our series</p>
          {SERIES.filter((s) => s.group !== "computer").map((s) => <Link key={s.slug} href={`/series/${s.slug}`} className={`${row} flex items-center gap-3`}><span className="h-7 w-5 rounded-[2px_3px_3px_2px]" style={{ background: s.color }} aria-hidden />{s.name}</Link>)}
          <div className="mt-4 border-t border-line pt-3">
            <Link href="/bulk-orders" className={row}>School and bulk orders</Link><Link href="/catalogue" className={row}>Download catalogue</Link><Link href="/track" className={row}>Track order</Link><Link href="/about" className={row}>About us</Link><Link href="/contact" className={row}>Contact</Link>
          </div>
        </nav>
      </dialog>
    </div>
  );
}
