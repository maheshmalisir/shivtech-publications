"use client";
import { Heart, Menu, Search, ShoppingCart, User, X } from "lucide-react";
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
      <Search size={19} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mute" />
      <input id={id} name="q" type="search" autoComplete="off" value={q} placeholder="Search by subject, class or series" className="field !bg-paper !pl-11"
        role="combobox" aria-expanded={show} aria-controls={`${id}-l`} aria-activedescendant={at >= 0 ? `${id}-${at}` : undefined}
        onChange={(e) => type(e.target.value)} onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
          if (!show) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setAt((at + 1) % hits.length); }
          if (e.key === "ArrowUp") { e.preventDefault(); setAt((at <= 0 ? hits.length : at) - 1); }
        }} />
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

const Badge = ({ n }: { n: number }) => (n ? <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-sun px-1 text-[0.8rem] font-semibold leading-none text-navy">{n > 99 ? "99+" : n}</span> : null);

export function HeaderIcons() {
  const { count, wishlist, me } = useStore();
  const c = "relative grid size-11 place-items-center rounded-lg text-navy hover:bg-sky";
  return (
    <div className="ml-auto flex items-center md:gap-1">
      <Link href={me ? (me.role === "admin" ? "/admin" : "/account") : "/login"} className={`${c} lg:flex lg:w-auto lg:gap-2 lg:px-3`} aria-label={me ? `Account, signed in as ${me.name}` : "Log in"}>
        <User size={22} aria-hidden /><span className="hidden max-w-32 truncate font-semibold lg:block">{me ? me.name.split(" ")[0] : "Log in"}</span>
      </Link>
      <Link href="/wishlist" className={c} aria-label={`Wishlist, ${wishlist.length} saved`}><Heart size={22} aria-hidden /><Badge n={wishlist.length} /></Link>
      <Link href="/cart" className={c} aria-label={`Cart, ${count} ${count === 1 ? "book" : "books"}`}><ShoppingCart size={22} aria-hidden /><Badge n={count} /></Link>
    </div>
  );
}

export function MobileMenu() {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  useEffect(() => { ref.current?.close(); }, [path]);
  const row = "block rounded-lg px-3 py-2.5 font-display text-lg font-semibold text-navy hover:bg-sky";
  return (
    <div className="-ml-2 md:hidden">
      <button type="button" className="grid size-11 place-items-center rounded-lg text-navy" aria-label="Open menu" onClick={() => ref.current?.showModal()}><Menu size={24} aria-hidden /></button>
      <dialog ref={ref} aria-label="Menu" className="m-0 h-dvh max-h-none w-[86vw] max-w-sm overflow-y-auto bg-white p-4" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div className="mb-2 flex items-center justify-between"><span className="px-3 font-display text-xl font-bold text-navy">Menu</span>
          <button type="button" className="grid size-11 place-items-center" aria-label="Close menu" onClick={() => ref.current?.close()}><X size={24} aria-hidden /></button></div>
        <nav aria-label="Mobile">
          <Link href="/books" className={row}>All books</Link>
          {CLASSES.map((c) => <Link key={c.slug} href={c.series ? `/series/${c.series}` : `/class/${c.slug}`} className={row}>{c.name}</Link>)}
          <p className="mt-4 border-t border-line px-3 pb-1 pt-4 text-mute">Our series</p>
          {SERIES.filter((s) => s.group !== "computer").map((s) => <Link key={s.slug} href={`/series/${s.slug}`} className={`${row} flex items-center gap-3`}><span className="h-7 w-5 rounded-[2px_3px_3px_2px]" style={{ background: s.color }} aria-hidden />{s.name}</Link>)}
          <div className="mt-4 border-t border-line pt-3">
            <Link href="/bulk-orders" className={row}>School and bulk orders</Link><Link href="/track" className={row}>Track order</Link><Link href="/contact" className={row}>Contact</Link>
          </div>
        </nav>
      </dialog>
    </div>
  );
}
