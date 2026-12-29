"use client";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

type Line = { id: number; qty: number };
type Me = { name: string; role: string } | null;
export const MAX_QTY = 50;

/* Cart and wishlist live in localStorage so guests keep them. Prices never do: the server prices every cart. */
const EMPTY = "[]";
const listeners = new Set<() => void>();
const memory: Record<string, string> = {};
const read = (k: string) => { try { return localStorage.getItem(k) ?? EMPTY; } catch { return memory[k] ?? EMPTY; } };
const write = (k: string, v: unknown) => { memory[k] = JSON.stringify(v); try { localStorage.setItem(k, memory[k]); } catch {} listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); window.addEventListener("storage", l); return () => { listeners.delete(l); window.removeEventListener("storage", l); }; };
function parse<T>(raw: string, ok: (x: unknown) => boolean): T[] { try { const v = JSON.parse(raw); return Array.isArray(v) ? (v.filter(ok) as T[]) : []; } catch { return []; } }
const isLine = (x: unknown) => { const l = x as Line; return Number.isInteger(l?.id) && Number.isInteger(l?.qty) && l.qty > 0 && l.qty <= MAX_QTY; };
const isId = (x: unknown) => Number.isInteger(x);
const nowCart = () => parse<Line>(read("st-cart"), isLine);
const nowWish = () => parse<number>(read("st-wish"), isId);

type Store = {
  ready: boolean; cart: Line[]; count: number; wishlist: number[]; me: Me;
  add: (id: number, qty: number, title: string) => void; setQty: (id: number, qty: number) => void; clearCart: () => void; toggleWish: (id: number, title: string) => void;
};
const Ctx = createContext<Store | null>(null);
export const useStore = () => useContext(Ctx)!;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const rawCart = useSyncExternalStore(subscribe, () => read("st-cart"), () => EMPTY);
  const rawWish = useSyncExternalStore(subscribe, () => read("st-wish"), () => EMPTY);
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [me, setMe] = useState<Me>(null);
  const [toast, setToast] = useState<{ text: string; cart?: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const signedIn = useRef(false);

  useEffect(() => {
    // Signing in merges the browser's wishlist into the account's. Signing out reloads the page.
    fetch("/api/me", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ wishlist: nowWish() }) })
      .then((r) => r.json()).then((d) => { signedIn.current = Boolean(d.me); setMe(d.me); if (d.me) write("st-wish", d.wishlist); }).catch(() => {});
  }, []);

  const say = useCallback((text: string, cart = false) => { clearTimeout(timer.current); setToast({ text, cart }); timer.current = setTimeout(() => setToast(null), 3500); }, []);

  const value = useMemo<Store>(() => {
    const cart = parse<Line>(rawCart, isLine);
    return {
      ready, cart, count: cart.reduce((n, l) => n + l.qty, 0), wishlist: parse<number>(rawWish, isId), me,
      add(id, qty, title) {
        const c = nowCart(); const has = c.find((l) => l.id === id);
        const next = Math.min(MAX_QTY, (has?.qty ?? 0) + qty);
        write("st-cart", has ? c.map((l) => (l.id === id ? { id, qty: next } : l)) : [...c, { id, qty: next }]);
        say(`Added to cart: ${title}`, true);
      },
      setQty(id, qty) { write("st-cart", qty < 1 ? nowCart().filter((l) => l.id !== id) : nowCart().map((l) => (l.id === id ? { id, qty: Math.min(MAX_QTY, qty) } : l))); },
      clearCart() { write("st-cart", []); },
      toggleWish(id, title) {
        const w = nowWish(); const on = !w.includes(id);
        write("st-wish", on ? [...w, id] : w.filter((x) => x !== id));
        say(on ? `Saved to wishlist: ${title}` : `Removed from wishlist: ${title}`);
        if (signedIn.current) fetch("/api/wishlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, on }) }).catch(() => {});
      },
    };
  }, [rawCart, rawWish, ready, me, say]);

  return (
    <Ctx value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center">
        {toast && (
          <div className="pointer-events-auto flex max-w-md items-center gap-4 rounded-xl bg-navy px-4 py-3 text-white shadow-xl" style={{ animation: "pop .25s var(--ease-out)" }}>
            <span className="line-clamp-2">{toast.text}</span>
            {toast.cart && <Link href="/cart" onClick={() => setToast(null)} className="shrink-0 font-semibold text-sun underline underline-offset-4">View cart</Link>}
          </div>
        )}
      </div>
    </Ctx>
  );
}
