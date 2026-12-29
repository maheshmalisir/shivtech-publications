import "server-only";
import { randomBytes } from "node:crypto";
import { asc, eq } from "drizzle-orm";
import sharp from "sharp";
import { db } from "@/db";
import { files } from "@/db/schema";

export class FileError extends Error {}
const given = (f: FormDataEntryValue | null): f is File => f instanceof File && f.size > 0;

async function store(mime: string, data: Buffer) {
  const id = randomBytes(12).toString("base64url");
  const MB = 1024 * 1024;
  await db.transaction(async (tx) => {
    for (let part = 0; part * MB < data.length; part++) await tx.insert(files).values({ id, part, mime, data: data.subarray(part * MB, (part + 1) * MB) });
  });
  return `/media/${id}`;
}
export async function readFile(id: string) {
  const parts = await db.select().from(files).where(eq(files.id, id)).orderBy(asc(files.part));
  return parts.length ? { mime: parts[0].mime, data: Buffer.concat(parts.map((p) => p.data)) } : null;
}
/** Re-encodes every image, which also strips anything hidden in the upload. */
export async function saveImage(f: FormDataEntryValue | null, width: number) {
  if (!given(f)) return null;
  if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) throw new FileError(`"${f.name}" is not a JPG, PNG or WebP image.`);
  let out: Buffer;
  try {
    out = await sharp(Buffer.from(await f.arrayBuffer()), { limitInputPixels: 60e6 }).rotate().resize({ width, height: width * 3, fit: "inside", withoutEnlargement: true }).webp({ quality: 86 }).toBuffer();
  } catch { throw new FileError(`"${f.name}" could not be read as an image.`); }
  return store("image/webp", out);
}
export async function savePdf(f: FormDataEntryValue | null) {
  if (!given(f)) return null;
  const data = Buffer.from(await f.arrayBuffer());
  if (data.subarray(0, 5).toString("latin1") !== "%PDF-") throw new FileError(`"${f.name}" is not a PDF.`);
  return store("application/pdf", data);
}
export async function removeFile(url: string | null) {
  if (url?.startsWith("/media/")) await db.delete(files).where(eq(files.id, url.slice(7)));
}
