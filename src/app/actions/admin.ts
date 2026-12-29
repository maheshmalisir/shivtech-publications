"use server";
import { and, eq, ne, or } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { banners, books, enquiries, ENQUIRY_STATUSES, settings } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { EXAMS, MASCOTS, MEDIUMS, SERIES, SUBJECTS } from "@/lib/catalogue";
import { FileError, removeFile, saveImage, savePdf } from "@/lib/files";
import { slugify } from "@/lib/format";
import { advanceOrder, cancelOrder, markRefunded } from "@/lib/orders";
import { DEFAULTS } from "@/lib/settings";
import { optional, parseForm, text, type FormState } from "@/lib/validate";

const id = z.coerce.number().int().positive().max(2147483647);
const paise = (label: string, min: number) => z.coerce.number({ error: `Enter ${label} in rupees` }).min(min, `Enter ${label} of ₹${min} or more`).max(100000, "That looks too high").transform((n) => Math.round(n * 100));
const whole = (label: string) => z.coerce.number({ error: `Enter ${label}` }).int("Use a whole number").min(0, "Cannot be negative").max(1000000);
const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 60);
const oneOf = (list: string[], label: string) => z.string().refine((v) => list.includes(v), `Choose ${label}`);
const flag = z.string().optional().transform((v) => v === "on");

const Book = z.object({
  title: text("a title", 160, 3), code: optional(30), slug: optional(160), series: oneOf(SERIES.map((s) => s.slug), "a series"), standard: z.coerce.number().int().min(1).max(12),
  exam: oneOf(["", ...EXAMS], "an exam"), subject: oneOf(["", ...SUBJECTS], "a subject"), medium: oneOf(["", ...MEDIUMS], "a medium"),
  isbn: optional(20), edition: optional(60), pages: z.union([z.literal("").transform(() => null), whole("the number of pages")]),
  mrp: paise("the MRP", 1), price: paise("the selling price", 1), stock: whole("the stock"), description: optional(4000), highlights: optional(4000), contents: optional(8000),
  featured: flag, comingSoon: flag, active: flag,
}).refine((b) => b.price <= b.mrp, { path: ["price"], message: "The selling price cannot be more than the MRP" });

export async function saveBook(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, fail } = parseForm(Book, form);
  if (fail) return fail;
  const given = form.get("id") ? id.safeParse(form.get("id")) : null;
  const old = given?.success ? (await db.select().from(books).where(eq(books.id, given.data)))[0] : undefined;
  if (given && !old) return { message: "This book no longer exists." };
  const values = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;
  const slug = slugify(data.slug || data.title);
  if (!slug) return { values, errors: { slug: "Enter a web address using English letters" }, message: "Please check the highlighted fields." };
  const [clash] = await db.select().from(books).where(and(or(eq(books.slug, slug), data.code ? eq(books.code, data.code) : undefined), old ? ne(books.id, old.id) : undefined));
  if (clash) return { values, message: "Please check the highlighted fields.", errors: clash.slug === slug ? { slug: `"${clash.title}" already uses this web address` } : { code: `"${clash.title}" already uses this code` } };

  const gone = form.getAll("removePage").map(String);
  const kept = (old?.samplePages ?? []).filter((p) => !gone.includes(p));
  let cover: string | null, pdf: string | null; const pages: string[] = [];
  try {
    cover = await saveImage(form.get("cover"), 900);
    pdf = await savePdf(form.get("samplePdf"));
    for (const f of form.getAll("samplePages").slice(0, 20)) { const u = await saveImage(f, 1200); if (u) pages.push(u); }
  } catch (e) { if (e instanceof FileError) return { values, message: e.message }; throw e; }
  const dropCover = form.get("removeCover") === "on", dropPdf = form.get("removePdf") === "on";
  const row = {
    ...data, slug, code: data.code || null, highlights: lines(data.highlights), contents: lines(data.contents), updatedAt: new Date(),
    coverUrl: cover ?? (dropCover ? null : old?.coverUrl ?? null), samplePdfUrl: pdf ?? (dropPdf ? null : old?.samplePdfUrl ?? null), samplePages: [...kept, ...pages],
  };
  // If stock was not edited here, leave it alone: an order may have changed it while this form was open.
  if (old) {
    const { stock, ...rest } = row;
    await db.update(books).set(Number(form.get("stockWas")) === stock ? rest : row).where(eq(books.id, old.id));
    for (const u of [cover || dropCover ? old.coverUrl : null, pdf || dropPdf ? old.samplePdfUrl : null, ...old.samplePages.filter((p) => gone.includes(p))]) await removeFile(u);
  } else await db.insert(books).values(row);
  redirect(`/admin/books?saved=${encodeURIComponent(data.title)}`);
}

export async function quickBook(form: FormData) {
  await requireAdmin();
  const r = z.object({ id, price: paise("a price", 1), stock: whole("the stock"), stockWas: z.coerce.number() }).safeParse(Object.fromEntries(form));
  if (!r.success) return;
  const [b] = await db.select().from(books).where(eq(books.id, r.data.id));
  if (!b) return;
  await db.update(books).set({ price: r.data.price, mrp: b.mrp === b.price ? r.data.price : Math.max(b.mrp, r.data.price), updatedAt: new Date(), ...(r.data.stock !== r.data.stockWas ? { stock: r.data.stock } : {}) }).where(eq(books.id, b.id));
  refresh();
}
export async function deleteBook(form: FormData) {
  await requireAdmin();
  const [b] = await db.select().from(books).where(eq(books.id, id.parse(form.get("id"))));
  if (b) await db.delete(books).where(eq(books.id, b.id));
  if (b) for (const u of [b.coverUrl, b.samplePdfUrl, ...b.samplePages]) await removeFile(u);
  redirect("/admin/books");
}

export async function moveOrder(form: FormData) {
  await requireAdmin();
  const n = id.parse(form.get("id")), to = String(form.get("to"));
  if (to === "cancelled") await cancelOrder(n, "Order cancelled by Shivtech Publications");
  else if (to === "refunded") await markRefunded(n);
  else if (to === "packed" || to === "shipped" || to === "delivered") await advanceOrder(n, to, String(form.get("courier") ?? "").trim().slice(0, 80), String(form.get("trackingNo") ?? "").trim().slice(0, 80));
  refresh();
}

const Banner = z.object({
  title: text("a heading", 120, 3), subtitle: optional(200), ctaLabel: text("the button text", 40), ctaHref: z.string().trim().max(400, "This address is too long").regex(/^\/(?![/\\])\S*$/, "Use a page on this site, starting with /"),
  cta2Label: optional(40), cta2Href: z.union([z.literal(""), z.string().trim().max(400, "This address is too long").regex(/^\/(?![/\\])\S*$/, "Use a page on this site, starting with /")]), art: z.enum(["covers", "stack"]),
  theme: z.enum(["sky", "sun", "coral", "leaf"]), mascot: oneOf(MASCOTS, "a pose"), sort: whole("the position"), active: flag,
});
export async function saveBanner(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, fail } = parseForm(Banner, form);
  if (fail) return fail;
  const old = form.get("id") ? (await db.select().from(banners).where(eq(banners.id, id.parse(form.get("id")))))[0] : undefined;
  let img: string | null;
  try { img = await saveImage(form.get("image"), 2400); } catch (e) { if (e instanceof FileError) return { message: e.message }; throw e; }
  const drop = form.get("removeImage") === "on";
  const row = { ...data, imageUrl: img ?? (drop ? null : old?.imageUrl ?? null) };
  if (old) { await db.update(banners).set(row).where(eq(banners.id, old.id)); if (img || drop) await removeFile(old.imageUrl); } else await db.insert(banners).values(row);
  redirect("/admin/banners");
}
export async function deleteBanner(form: FormData) {
  await requireAdmin();
  const [b] = await db.select().from(banners).where(eq(banners.id, id.parse(form.get("id"))));
  if (b) await db.delete(banners).where(eq(banners.id, b.id));
  await removeFile(b?.imageUrl ?? null);
  redirect("/admin/banners");
}

export async function updateEnquiry(form: FormData) {
  await requireAdmin();
  const r = z.object({ id, status: z.enum(ENQUIRY_STATUSES), notes: optional(4000) }).parse(Object.fromEntries(form));
  await db.update(enquiries).set({ status: r.status, notes: r.notes }).where(eq(enquiries.id, r.id));
  refresh();
}

const portal = z.union([z.literal(""), z.url({ protocol: /^https$/, error: "Enter a full address starting with https://" })]);
const Settings = z.object({
  shippingFee: paise("the delivery fee", 0), freeShippingAbove: paise("an order value", 0), codEnabled: flag, announcement: optional(140),
  contactPhone: optional(40), contactWhatsapp: optional(40), contactEmail: z.union([z.literal(""), z.email("Enter a valid email address")]), contactAddress: optional(400),
  socialFacebook: portal, socialInstagram: portal, socialYoutube: portal, socialX: portal,
  portalClasses: portal, portalSchools: portal, portalStudents: portal, portalParents: portal,
});
export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, fail } = parseForm(Settings, form);
  if (fail) return fail;
  for (const key of Object.keys(DEFAULTS) as (keyof typeof DEFAULTS)[]) {
    const value = String(data[key]);
    await db.insert(settings).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
  }
  refresh();
  return { ok: true, message: "Settings saved. The store is using them now." };
}
