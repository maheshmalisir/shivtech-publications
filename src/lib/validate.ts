import { z } from "zod";
import { STATES } from "./catalogue";

export const text = (label: string, max: number, min = 1) => z.string({ error: `Enter ${label}` }).trim().min(min, `Enter ${label}`).max(max, `Keep this under ${max} characters`);
export const optional = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`).default("");
export const email = z.string({ error: "Enter an email address" }).trim().toLowerCase().max(200).pipe(z.email("Enter an email address like name@example.com"));
export const phone = z.string({ error: "Enter a mobile number" }).transform((s) => s.replace(/[\s()-]/g, "").replace(/^(\+91|0091|0)(?=\d{10}$)/, "")).pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a 10 digit Indian mobile number"));
export const password = z.string().min(8, "Use at least 8 characters").max(200, "Use fewer than 200 characters");
export const address = z.object({
  line1: text("your address", 200, 5), line2: optional(200), city: text("your city or town", 80, 2),
  state: z.enum(STATES as [string, ...string[]], { error: "Choose your state" }), pincode: z.string({ error: "Enter a PIN code" }).trim().regex(/^[1-9]\d{5}$/, "Enter a 6 digit PIN code"),
});

export type FormState = { ok?: boolean; message?: string; errors?: Record<string, string>; values?: Record<string, string> };

/** Field errors plus what was typed, so a failed form never loses the visitor's work. */
export function parseForm<T extends z.ZodType>(schema: T, form: FormData): { data: z.output<T>; fail?: undefined } | { data?: undefined; fail: FormState } {
  const raw = Object.fromEntries([...form.entries()].filter(([k, v]) => typeof v === "string" && !k.startsWith("$"))) as Record<string, string>;
  const r = schema.safeParse(raw);
  if (r.success) return { data: r.data };
  const errors: Record<string, string> = {};
  for (const i of r.error.issues) errors[String(i.path.at(-1) ?? "form")] ??= i.message;
  const values = Object.fromEntries(Object.entries(raw).filter(([k]) => !/password/i.test(k)));
  return { fail: { errors, values, message: "Please check the highlighted fields." } };
}
/** Only paths on this site. */
export const safeNext = (v: unknown) => (typeof v === "string" && /^\/(?![/\\])[^\s\\]*$/.test(v) ? v : "/account");
