"use client";
import Link from "next/link";
import { sendEnquiry, trackOrder } from "@/app/actions/shop";
import { CLASSES, SERIES } from "@/lib/catalogue";
import { Empty } from "./empty";
import { ActionForm, Field } from "./form";

const Trap = () => <div className="absolute -left-[9999px]" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>;
export function BulkForm() {
  return (
    <ActionForm action={sendEnquiry} submit="Send enquiry" buttonClass="btn !min-h-12 w-full sm:w-auto" done={<Empty pose="medal" title="Enquiry received"><p>Thank you. Our team will reply by phone or email with availability and a quotation.</p><Link href="/books" className="btn btn-line mt-5">Browse books</Link></Empty>}>
      {(s) => <>
        <input type="hidden" name="kind" value="bulk" /><Trap />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field state={s} label="School or organisation" name="organisation" required autoComplete="organization" className="sm:col-span-2" />
          <Field state={s} label="Type" name="orgType" required options={["School", "Junior college", "Coaching class", "Library", "Bookseller or distributor", "NGO or trust", "Other"]} />
          <Field state={s} label="City or town" name="city" required autoComplete="address-level2" />
          <Field state={s} label="Contact person" name="name" required autoComplete="name" />
          <Field state={s} label="Mobile number" name="phone" type="tel" inputMode="tel" required autoComplete="tel" />
          <Field state={s} label="Email" name="email" type="email" required autoComplete="email" />
          <Field state={s} label="Approximate copies" name="copies" type="number" min={1} inputMode="numeric" required />
        </div>
        <fieldset><legend className="label">Books you are interested in</legend><div className="grid gap-x-6 sm:grid-cols-2">{[...CLASSES.slice(0, 3).map((c) => c.name), ...SERIES.map((x) => x.name)].map((n) => <label key={n} className="flex min-h-9 items-center gap-2.5"><input type="checkbox" name="interests" value={n} className="size-[1.1rem] accent-blue" />{n}</label>)}</div></fieldset>
        <Field state={s} label="Titles, quantities or anything else" name="message" rows={5} maxLength={3000} />
      </>}
    </ActionForm>
  );
}
export function ContactForm() {
  return <ActionForm action={sendEnquiry} submit="Send message" done={<p className="note-good">Thank you. We have your message and will reply by email.</p>}>{(s) => <><input type="hidden" name="kind" value="contact" /><Trap />
    <Field state={s} label="Your name" name="name" required autoComplete="name" /><Field state={s} label="Email" name="email" type="email" required autoComplete="email" /><Field state={s} label="Mobile number" name="phone" type="tel" autoComplete="tel" />
    <Field state={s} label="Message" name="message" rows={6} required maxLength={3000} hint="For help with an order, include the order number" /></>}</ActionForm>;
}
export function TrackForm() {
  return <ActionForm action={trackOrder} submit="Find my order" busy="Looking…" buttonClass="btn w-full">{(s) => <><Field state={s} label="Order number" name="number" required placeholder="ST…" autoCapitalize="characters" /><Field state={s} label="Mobile number on the order" name="phone" type="tel" inputMode="tel" required autoComplete="tel" /></>}</ActionForm>;
}
