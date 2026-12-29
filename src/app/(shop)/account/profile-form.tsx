"use client";
import { ActionForm, Field, type Action } from "@/components/form";
import { STATES } from "@/lib/catalogue";
export function ProfileForm({ action, v }: { action: Action; v: Record<string, string> }) {
  return <ActionForm action={action} submit="Save details">{(s) => <>
    <Field state={s} label="Full name" name="name" required defaultValue={v.name} autoComplete="name" /><Field state={s} label="Mobile number" name="phone" type="tel" required defaultValue={v.phone} autoComplete="tel" />
    <Field state={s} label="Flat, building and street" name="line1" required defaultValue={v.line1} autoComplete="address-line1" /><Field state={s} label="Area or landmark" name="line2" defaultValue={v.line2} autoComplete="address-line2" />
    <div className="grid gap-4 sm:grid-cols-2"><Field state={s} label="PIN code" name="pincode" required inputMode="numeric" maxLength={6} defaultValue={v.pincode} autoComplete="postal-code" /><Field state={s} label="City or town" name="city" required defaultValue={v.city} autoComplete="address-level2" /></div>
    <Field state={s} label="State" name="state" required options={STATES} defaultValue={v.state} />
  </>}</ActionForm>;
}
