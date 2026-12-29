"use client";
import Image from "next/image";
import { ActionForm, Field, type Action } from "@/components/form";
import type { Book } from "@/db/schema";
import { EXAMS, MEDIUMS, SERIES, SUBJECTS } from "@/lib/catalogue";

const Box = ({ title, children }: { title: string; children: React.ReactNode }) => <fieldset className="card p-5 sm:p-6"><legend className="float-left mb-4 w-full font-display text-xl font-bold text-navy">{title}</legend><div className="clear-both grid gap-4 sm:grid-cols-2">{children}</div></fieldset>;
const Tick = ({ name, on, children }: { name: string; on: boolean; children: React.ReactNode }) => <label className="flex min-h-9 items-center gap-2.5 sm:col-span-2"><input type="checkbox" name={name} defaultChecked={on} className="size-[1.1rem] accent-blue" />{children}</label>;
const file = "field file:mr-3 file:rounded-md file:border-0 file:bg-sky file:px-3 file:py-1 file:font-semibold file:text-navy";

export function BookForm({ action, b }: { action: Action; b: Book | null }) {
  const none = (t: string): [string, string] => ["", t];
  const same = (l: string[]) => l.map((x) => [x, x] as [string, string]);
  return (
    <ActionForm action={action} submit={b ? "Save changes" : "Add book"} busy="Saving…" className="space-y-6">{(s) => {
      const tick = (k: string, d: boolean) => (s.values ? s.values[k] === "on" : d);
      return <div className="space-y-6" key={s.values ? JSON.stringify(s.values) : "first"}>
        {b && <><input type="hidden" name="id" value={b.id} /><input type="hidden" name="stockWas" value={b.stock} /></>}
        <Box title="Book">
          <Field state={s} label="Title" name="title" required defaultValue={b?.title} className="sm:col-span-2" />
          <Field state={s} label="Series" name="series" required options={SERIES.map((x) => [x.slug, x.name] as [string, string])} defaultValue={b?.series} />
          <Field state={s} label="Standard" name="standard" required options={Array.from({ length: 12 }, (_, i) => [String(12 - i), `Std. ${12 - i}`] as [string, string])} defaultValue={String(b?.standard ?? 12)} />
          <Field state={s} label="Subject" name="subject" options={[none("Not for one subject"), ...same(SUBJECTS)]} defaultValue={b?.subject} />
          <Field state={s} label="Exam" name="exam" options={[none("None"), ...same(EXAMS)]} defaultValue={b?.exam} />
          <Field state={s} label="Book code" name="code" defaultValue={b?.code ?? ""} /><Field state={s} label="Medium" name="medium" options={[none("Not stated"), ...same(MEDIUMS)]} defaultValue={b?.medium} />
          <Field state={s} label="ISBN" name="isbn" defaultValue={b?.isbn} /><Field state={s} label="Edition" name="edition" defaultValue={b?.edition} />
          <Field state={s} label="Pages" name="pages" type="number" min={0} defaultValue={b?.pages ?? ""} /><Field state={s} label="Web address" name="slug" defaultValue={b?.slug} hint="Made from the title if left blank" />
        </Box>
        <Box title="Price and stock">
          <Field state={s} label="MRP (₹)" name="mrp" type="number" step="0.01" required defaultValue={b ? b.mrp / 100 : ""} /><Field state={s} label="Selling price (₹)" name="price" type="number" step="0.01" required defaultValue={b ? b.price / 100 : ""} hint="Same as MRP for no discount" />
          <Field state={s} label="Copies in stock" name="stock" type="number" min={0} required defaultValue={b?.stock ?? 0} />
          <Tick name="active" on={tick("active", b?.active ?? true)}>Show on the store</Tick><Tick name="comingSoon" on={tick("comingSoon", b?.comingSoon ?? false)}>Coming soon (visible, but cannot be ordered)</Tick><Tick name="featured" on={tick("featured", b?.featured ?? false)}>Bestseller (shown in Bestselling Books until real sales decide the order)</Tick>
        </Box>
        <Box title="Pictures and samples">
          <div className="sm:col-span-2"><label className="label" htmlFor="cover">Cover image <span className="font-normal text-mute">(JPG, PNG or WebP, 3:4 upright)</span></label>{b?.coverUrl && <div className="mb-2 flex items-center gap-4"><Image src={b.coverUrl} alt="Current cover" width={72} height={96} className="rounded" /><label className="flex items-center gap-2"><input type="checkbox" name="removeCover" />Remove this cover</label></div>}<input id="cover" name="cover" type="file" accept="image/jpeg,image/png,image/webp" className={file} /><p className="mt-1 text-mute">Without a cover, the store shows a designed stand-in.</p></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="sp">Sample pages <span className="font-normal text-mute">(images, shown in Look inside)</span></label>{!!b?.samplePages.length && <ul className="mb-2 flex flex-wrap gap-3">{b.samplePages.map((p, i) => <li key={p} className="text-center"><Image src={p} alt={`Sample page ${i + 1}`} width={72} height={96} className="rounded border border-line" /><label className="flex items-center justify-center gap-1.5"><input type="checkbox" name="removePage" value={p} />Remove</label></li>)}</ul>}<input id="sp" name="samplePages" type="file" multiple accept="image/jpeg,image/png,image/webp" className={file} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="pdf">Sample PDF</label>{b?.samplePdfUrl && <p className="mb-2 flex items-center gap-4"><a className="link" href={b.samplePdfUrl} target="_blank">Current PDF</a><label className="flex items-center gap-2"><input type="checkbox" name="removePdf" />Remove</label></p>}<input id="pdf" name="samplePdf" type="file" accept="application/pdf" className={file} /></div>
        </Box>
        <Box title="Description">
          <Field state={s} label="About this book" name="description" rows={5} defaultValue={b?.description} className="sm:col-span-2" />
          <Field state={s} label="Highlights" name="highlights" rows={4} defaultValue={b?.highlights.join("\n")} hint="One on each line" /><Field state={s} label="Contents" name="contents" rows={4} defaultValue={b?.contents.join("\n")} hint="One chapter on each line" />
        </Box>
      </div>;
    }}</ActionForm>
  );
}
