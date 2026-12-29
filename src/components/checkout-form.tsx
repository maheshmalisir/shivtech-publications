"use client";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { checkout, type CheckoutState } from "@/app/actions/shop";
import { STATES } from "@/lib/catalogue";
import { BookCover } from "./book-cover";
import { LoadError, Totals, usePricedCart } from "./cart-client";
import { Empty } from "./empty";
import { Field } from "./form";
import { pay } from "./pay";
import { useStore } from "./store";

export function CheckoutForm({ initial, signedIn, online, cod }: { initial: Record<string, string>; signedIn: boolean; online: boolean; cod: boolean }) {
  const [state, run, pending] = useActionState<CheckoutState, FormData>(checkout, {});
  const { data, error, retry, empty, stale } = usePricedCart(state);
  const { cart, clearCart } = useStore();
  const [method, setMethod] = useState(online ? "razorpay" : "cod");
  const started = useRef(false);
  const top = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.message) top.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')?.focus();
    const p = state.placed;
    if (!p || started.current) return;
    started.current = true;
    clearCart();
    const open = (note = "") => location.assign(p.href + note); // full load, so the key in the link is read afresh
    if (!p.pay) return open("&placed=1");
    pay(p.pay).then((r) => open(r === "paid" ? "&placed=1" : r === "checking" ? "&checking=1" : "")).catch(() => open("&payerror=1"));
  }, [state, clearCart]);

  if (state.placed) return <Empty pose="secure" title={state.placed.pay ? "Waiting for your payment" : "Placing your order"}><p role="status">Please keep this page open. If nothing happens, <a className="link" href={state.placed.href}>open your order</a>.</p></Empty>;
  if (empty) return <Empty pose="backpack" title="Your cart is empty"><p>Add a book before checking out.</p><Link href="/books" className="btn mt-5">Browse books</Link></Empty>;
  if (!online && !cod) return <p className="note-bad">Checkout is closed for a short while. Your cart is saved, so please come back soon.</p>;
  const v = { ...initial, ...state.values };
  const f = { state };
  const radio = (value: string, title: string, text: string) => (
    <label className={`flex items-start gap-3 rounded-[10px] border-[1.5px] p-4 ${method === value ? "border-blue bg-paper" : "border-line"}`}>
      <input type="radio" name="method" value={value} checked={method === value} onChange={() => setMethod(value)} className="mt-1.5 size-4 accent-blue" />
      <span><span className="block font-semibold text-navy">{title}</span>{text}</span>
    </label>
  );
  return (
    <form ref={top} noValidate className="grid items-start gap-8 lg:grid-cols-[1fr_23rem]" onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); startTransition(() => run(d)); }}>
      <input type="hidden" name="lines" value={JSON.stringify(cart)} /><input type="hidden" name="total" value={data?.total ?? 0} />
      <div className="space-y-8">
        {state.message && <p role="alert" tabIndex={-1} className="note-bad">{state.message}</p>}
        {!signedIn && <p className="rounded-[10px] bg-paper px-4 py-3">Have an account? <Link className="link" href="/login?next=/checkout">Log in</Link> to fill this in faster. You can also order as a guest.</p>}
        <fieldset><legend className="mb-4 font-display text-2xl font-bold text-navy">Your details</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field {...f} label="Full name" name="name" required autoComplete="name" defaultValue={v.name} className="sm:col-span-2" />
            <Field {...f} label="Mobile number" name="phone" required type="tel" inputMode="tel" autoComplete="tel" defaultValue={v.phone} hint="The courier may call this number" />
            <Field {...f} label="Email" name="email" required type="email" autoComplete="email" defaultValue={v.email} hint="For your order confirmation" />
          </div></fieldset>
        <fieldset><legend className="mb-4 font-display text-2xl font-bold text-navy">Delivery address</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field {...f} label="Flat, building and street" name="line1" required autoComplete="address-line1" defaultValue={v.line1} className="sm:col-span-2" />
            <Field {...f} label="Area or landmark" name="line2" autoComplete="address-line2" defaultValue={v.line2} className="sm:col-span-2" />
            <Field {...f} label="PIN code" name="pincode" required inputMode="numeric" maxLength={6} autoComplete="postal-code" defaultValue={v.pincode} />
            <Field {...f} label="City or town" name="city" required autoComplete="address-level2" defaultValue={v.city} />
            <Field {...f} label="State" name="state" required options={STATES} defaultValue={v.state || "Maharashtra"} className="sm:col-span-2" />
          </div></fieldset>
        <fieldset><legend className="mb-4 font-display text-2xl font-bold text-navy">Payment</legend>
          <div className="space-y-3">{online && radio("razorpay", "Pay online", "UPI, cards, net banking and wallets through Razorpay")}{cod && radio("cod", "Cash on delivery", "Pay when your books arrive")}</div></fieldset>
      </div>
      <aside aria-label="Order summary" className="card p-6 lg:sticky lg:top-40">
        <h2 className="mb-4 !text-xl">Order summary</h2>
        {error ? <LoadError retry={retry} /> : !data ? <div className="h-32 animate-pulse rounded bg-paper" /> : <>
          <ul className="mb-4 max-h-72 space-y-3 overflow-y-auto">{data.items.map(({ book, qty }) => <li key={book.id} className="flex items-center gap-3 leading-snug"><div className="w-11 shrink-0"><BookCover book={book} sizes="60px" /></div><span className="grow">{book.title}<span className="block text-mute">Quantity {qty}</span></span></li>)}</ul>
          <Totals d={data} />
        </>}
        <button className="btn mt-5 !min-h-12 w-full" disabled={pending || !data || stale || error}>{pending ? "Placing order…" : method === "cod" ? "Place order" : "Continue to payment"}</button>
        <p className="mt-3 text-center text-[0.95rem] text-mute">By ordering you agree to our <Link className="underline" href="/policies/terms">terms</Link> and <Link className="underline" href="/policies/returns">returns policy</Link>.</p>
      </aside>
    </form>
  );
}
