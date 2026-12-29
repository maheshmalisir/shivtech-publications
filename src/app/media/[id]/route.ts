import { eq } from "drizzle-orm";
import { db } from "@/db";
import { files } from "@/db/schema";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const [f] = await db.select().from(files).where(eq(files.id, (await params).id));
  if (!f) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(f.data), { headers: { "Content-Type": f.mime, "Cache-Control": "public, max-age=31536000, immutable", "Content-Disposition": "inline", "Content-Security-Policy": "default-src 'none'" } });
}
