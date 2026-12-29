"use client";
import { Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MAX_QTY, useStore } from "./store";

export function Stepper({ value, max, onChange, label }: { value: number; max: number; onChange: (n: number) => void; label: string }) {
  const b = "grid size-11 place-items-center text-navy hover:bg-sky disabled:opacity-35";
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="inline-flex items-center overflow-hidden rounded-[9px] border-[1.5px] border-[#b9c7da]">
      <button type="button" className={b} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="One fewer"><Minus size={16} /></button>
      <output className="min-w-8 text-center font-semibold text-navy tabular-nums">{value}</output>
      <button type="button" className={b} onClick={() => onChange(value + 1)} disabled={value >= Math.min(max, MAX_QTY)} aria-label="One more"><Plus size={16} /></button>
    </div>
  );
}

export function AddButton({ id, title, stock, soon, small }: { id: number; title: string; stock: number; soon?: boolean; small?: boolean }) {
  const { add } = useStore();
  if (soon) return <p className={`btn w-full !bg-sun-soft !text-[#5c4100] ${small ? "btn-sm" : ""}`}>Coming soon</p>;
  if (stock < 1) return <button className={`btn btn-line w-full ${small ? "btn-sm" : ""}`} disabled>Out of stock</button>;
  return <button className={`btn w-full ${small ? "btn-sm" : ""}`} onClick={() => add(id, 1, title)}><ShoppingCart size={17} aria-hidden />Add to cart</button>;
}

export function BuyBox({ id, title, stock, soon }: { id: number; title: string; stock: number; soon: boolean }) {
  const { add } = useStore();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  if (soon) return <div className="rounded-[9px] bg-sun-soft px-4 py-3 text-[#5c4100]"><strong className="font-semibold">Coming soon.</strong> We are preparing this book. Save it to your wishlist so you can find it when it is out.</div>;
  if (stock < 1) return <div className="note-bad">This book is out of stock right now. Save it to your wishlist to find it again quickly.</div>;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Stepper value={qty} max={stock} onChange={setQty} label={title} />
      <button className="btn btn-line grow sm:grow-0" onClick={() => add(id, qty, title)}><ShoppingCart size={18} aria-hidden />Add to cart</button>
      <button className="btn grow sm:grow-0" onClick={() => { add(id, qty, title); router.push("/checkout"); }}>Buy now</button>
    </div>
  );
}

export function WishButton({ id, title, wide }: { id: number; title: string; wide?: boolean }) {
  const { wishlist, toggleWish } = useStore();
  const on = wishlist.includes(id);
  return (
    <button type="button" aria-pressed={on} aria-label={wide ? undefined : `Save ${title} to wishlist`} onClick={() => toggleWish(id, title)}
      className={wide ? "inline-flex min-h-11 items-center gap-2 font-semibold text-navy hover:text-blue" : "grid size-11 place-items-center rounded-full text-navy hover:bg-paper hover:text-red"}>
      <Heart size={19} aria-hidden className={on ? "fill-red text-red" : ""} />{wide && (on ? "Saved to wishlist" : "Save to wishlist")}
    </button>
  );
}
