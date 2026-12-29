"use server";
import { randomBytes } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { passwordResets, sessions, users } from "@/db/schema";
import { allow, currentUser, forgive, endSession, sha, startSession } from "@/lib/auth";
import { sendMail } from "@/lib/mail";
import { checkPassword, hashPassword } from "@/lib/password";
import { siteUrl } from "@/lib/settings";
import { address, email, parseForm, password, phone, safeNext, text, type FormState } from "@/lib/validate";

const ip = async () => (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
const slow: FormState = { message: "Too many attempts. Please wait 15 minutes and try again." };

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const { data, fail } = parseForm(z.object({ name: text("your name", 100, 2), email, phone, password }), form);
  if (fail) return fail;
  if (!(await allow(`register:${await ip()}`, 20, 60))) return slow;
  const passwordHash = await hashPassword(data.password);
  const userId = await db.insert(users).values({ name: data.name, email: data.email, phone: data.phone, passwordHash }).then(([r]) => r.insertId, (e) => { if (e?.cause?.code === "ER_DUP_ENTRY") return 0; throw e; });
  const values = { name: data.name, email: data.email, phone: data.phone };
  if (!userId) return { errors: { email: "An account with this email already exists. Log in instead." }, values };
  await startSession(userId);
  redirect(safeNext(form.get("next")));
}

const DUMMY = `${"0".repeat(32)}:${"0".repeat(128)}`;
export async function login(_: FormState, form: FormData): Promise<FormState> {
  const { data, fail } = parseForm(z.object({ email, password: z.string().min(1, "Enter your password").max(200) }), form);
  if (fail) return fail;
  // Counted per email and address, so a stranger guessing passwords cannot lock the owner out.
  const pair = `login:${data.email}:${await ip()}`;
  if (!(await allow(pair, 10, 15)) || !(await allow(`login-ip:${await ip()}`, 60, 15))) return { ...slow, values: { email: data.email } };
  const [u] = await db.select().from(users).where(eq(users.email, data.email));
  const good = await checkPassword(data.password, u?.passwordHash ?? DUMMY); // same work whether or not the account exists
  if (!u || !good) return { message: "That email and password do not match. Please try again.", values: { email: data.email } };
  await forgive(pair);
  await startSession(u.id);
  const next = form.get("next");
  redirect(next ? safeNext(next) : u.role === "admin" ? "/admin" : "/account");
}

export async function logout() { await endSession(); redirect("/"); }

export async function forgotPassword(_: FormState, form: FormData): Promise<FormState> {
  const { data, fail } = parseForm(z.object({ email }), form);
  if (fail) return fail;
  if ((await allow(`forgot:${data.email}`, 3, 60)) && (await allow(`forgot-ip:${await ip()}`, 20, 60))) {
    const [u] = await db.select().from(users).where(eq(users.email, data.email));
    if (u) {
      const token = randomBytes(32).toString("base64url");
      await db.insert(passwordResets).values({ id: sha(token), userId: u.id, expiresAt: new Date(Date.now() + 3600e3) });
      await sendMail(u.email, "Reset your Shivtech Publications password", `Hello ${u.name},\n\nOpen this link within one hour to choose a new password:\n${siteUrl()}/reset-password?token=${token}\n\nIf you did not ask for this, you can ignore this email.`);
    }
  }
  return { ok: true };
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const { data, fail } = parseForm(z.object({ token: z.string().max(200), password }), form);
  if (fail) return fail;
  const link = and(eq(passwordResets.id, sha(data.token)), gt(passwordResets.expiresAt, new Date()));
  const [r] = await db.select().from(passwordResets).where(link);
  if (!r || !(await db.delete(passwordResets).where(link))[0].affectedRows) return { message: "This link has expired or was already used. Please ask for a new one." };
  await db.update(users).set({ passwordHash: await hashPassword(data.password) }).where(eq(users.id, r.userId));
  await db.delete(sessions).where(eq(sessions.userId, r.userId));
  await db.delete(passwordResets).where(eq(passwordResets.userId, r.userId));
  await startSession(r.userId);
  redirect("/account");
}

export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  const u = await currentUser();
  if (!u) redirect("/login");
  const { data, fail } = parseForm(z.object({ name: text("your name", 100, 2), phone }).extend(address.shape), form);
  if (fail) return fail;
  const { name, phone: tel, ...addr } = data;
  await db.update(users).set({ name, phone: tel, address: addr }).where(eq(users.id, u.id));
  return { ok: true, message: "Your details are saved.", values: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])) };
}
