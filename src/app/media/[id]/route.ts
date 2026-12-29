import { readFile } from "@/lib/files";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const f = await readFile((await params).id);
  if (!f) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(f.data), { headers: { "Content-Type": f.mime, "Cache-Control": "public, max-age=31536000, immutable", "Content-Disposition": "inline", "Content-Security-Policy": "default-src 'none'" } });
}
