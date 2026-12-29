import type { Metadata } from "next";
import { and, desc, eq } from "drizzle-orm";
import { updateEnquiry } from "@/app/actions/admin";
import { Head, pageNo, Pager, Status, Tabs } from "@/components/admin-ui";
import { db } from "@/db";
import { enquiries, ENQUIRY_STATUSES } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { dayTime } from "@/lib/format";
export const metadata: Metadata = { title: "Enquiries" };
const SIZE = 30;
export default async function Enquiries({ searchParams }: { searchParams: Promise<{ kind?: string; page?: string }> }) {
  await requireAdmin();
  const sp = await searchParams; const kind = sp.kind === "contact" ? "contact" : "bulk", page = pageNo(sp.page);
  const rows = await db.select().from(enquiries).where(and(eq(enquiries.kind, kind))).orderBy(desc(enquiries.id)).limit(SIZE + 1).offset((page - 1) * SIZE);
  return (<><Head title="Enquiries" /><Tabs on={kind} href={(v) => `/admin/enquiries?kind=${v}`} items={[["bulk", "Schools and bulk orders"], ["contact", "Messages"]]} />
    <ul className="space-y-4">{rows.slice(0, SIZE).map((e) => <li key={e.id} className="card grid gap-5 p-5 lg:grid-cols-[1.5fr_1fr]">
      <div><div className="flex flex-wrap items-center gap-3"><h2 className="!text-xl">{e.organisation || e.name}</h2><Status s={e.status} /><span className="text-mute">{dayTime(e.createdAt)}</span></div>
        {kind === "bulk" && <p className="mt-1">{e.orgType}, {e.city}. About <strong className="font-semibold text-navy">{e.copies?.toLocaleString("en-IN")} copies</strong>.</p>}{e.interests.length > 0 && <p className="mt-2 flex flex-wrap gap-1.5">{e.interests.map((i) => <span key={i} className="tag">{i}</span>)}</p>}
        {e.message && <p className="mt-3 whitespace-pre-wrap break-words">{e.message}</p>}<p className="mt-3">{e.name}{e.phone && <>, <a className="link" href={`tel:+91${e.phone}`}>{e.phone}</a></>}, <a className="link break-all" href={`mailto:${e.email}`}>{e.email}</a></p></div>
      <form action={updateEnquiry} className="space-y-3"><input type="hidden" name="id" value={e.id} /><label className="block"><span className="label">Status</span><select className="field" name="status" defaultValue={e.status}>{ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}</select></label><label className="block"><span className="label">Team notes</span><textarea className="field" name="notes" rows={3} defaultValue={e.notes} /></label><button className="btn btn-line btn-sm">Save</button></form>
    </li>)}</ul>{!rows.length && <p>Nothing here yet.</p>}<Pager page={page} more={rows.length > SIZE} href={(n) => `/admin/enquiries?kind=${kind}&page=${n}`} /></>);
}
