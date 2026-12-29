"use client";
import Link from "next/link";
import { ActionForm, Field, type Action } from "@/components/form";
export function LoginFields({ action, next }: { action: Action; next?: string }) {
  return <ActionForm action={action} submit="Log in" buttonClass="btn w-full">{(s) => <>
    {next && <input type="hidden" name="next" value={next} />}
    <Field state={s} label="Email" name="email" type="email" required autoComplete="email" />
    <Field state={s} label="Password" name="password" type="password" required autoComplete="current-password" />
    <p className="text-right"><Link className="link" href="/forgot-password">Forgot password?</Link></p>
  </>}</ActionForm>;
}
export function RegisterFields({ action, next }: { action: Action; next?: string }) {
  return <ActionForm action={action} submit="Create account" buttonClass="btn w-full">{(s) => <>
    {next && <input type="hidden" name="next" value={next} />}
    <Field state={s} label="Full name" name="name" required autoComplete="name" />
    <Field state={s} label="Email" name="email" type="email" required autoComplete="email" />
    <Field state={s} label="Mobile number" name="phone" type="tel" inputMode="tel" required autoComplete="tel" />
    <Field state={s} label="Password" name="password" type="password" required autoComplete="new-password" hint="At least 8 characters" />
  </>}</ActionForm>;
}
export function ForgotFields({ action }: { action: Action }) {
  return <ActionForm action={action} submit="Email me a link" buttonClass="btn w-full" done={<p className="note-good">If that email has an account, a reset link is on its way. It works for one hour.</p>}>{(s) => <Field state={s} label="Email" name="email" type="email" required autoComplete="email" />}</ActionForm>;
}
export function ResetFields({ action, token }: { action: Action; token: string }) {
  return <ActionForm action={action} submit="Save new password" buttonClass="btn w-full">{(s) => <><input type="hidden" name="token" value={token} /><Field state={s} label="New password" name="password" type="password" required autoComplete="new-password" hint="At least 8 characters" /></>}</ActionForm>;
}
