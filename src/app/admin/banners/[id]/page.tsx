import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { deleteBanner, saveBanner } from "@/app/actions/admin";
import { Head } from "@/components/admin-ui";
import { ConfirmButton } from "@/components/form";
import { db } from "@/db";
import { banners } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { BannerForm } from "./banner-form";
export const metadata: Metadata = { title: "Edit banner" };
export default async function EditBanner({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const b = id === "new" ? null : /^\d{1,9}$/.test(id) ? (await db.select().from(banners).where(eq(banners.id, Number(id))))[0] : undefined;
  if (b === undefined) notFound();
  return <div className="max-w-3xl"><Head title={b ? "Edit banner" : "Add a banner"} /><BannerForm action={saveBanner} b={b} />{b && <form action={deleteBanner} className="mt-8"><input type="hidden" name="id" value={b.id} /><ConfirmButton ask="Delete this banner?">Delete banner</ConfirmButton></form>}</div>;
}
