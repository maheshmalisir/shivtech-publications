"use client";
import { SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useTransition } from "react";
import { CLASSES, EXAMS, MEDIUMS, SERIES, SUBJECTS } from "@/lib/catalogue";
import type { Facets, Filters } from "@/lib/books";

const Group = ({ title, name, options, on }: { title: string; name: string; options: [string, string][]; on: string[] }) => (
  <fieldset className="border-t border-line py-4 first:border-0 first:pt-0">
    <legend className="float-left mb-1.5 w-full font-display text-[1.0625rem] font-semibold text-navy">{title}</legend>
    <div className="clear-both">
      {options.map(([v, t]) => <label key={v} className="flex min-h-9 items-center gap-2.5 hover:text-navy"><input type="checkbox" name={name} value={v} defaultChecked={on.includes(v)} className="size-[1.1rem] shrink-0 accent-blue" />{t}</label>)}
    </div>
  </fieldset>
);

const SORTS: [string, string][] = [["featured", "Featured"], ["bestselling", "Bestselling"], ["newest", "Newest"], ["price-low", "Price, low to high"], ["price-high", "Price, high to low"], ["title", "Title, A to Z"]];

/** Works as a plain GET form without JavaScript; with it, results update as you choose. */
export function Browse({ f, facets, total, children }: { f: Filters; facets: Facets; total: number; children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const form = useRef<HTMLFormElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [busy, start] = useTransition();
  const apply = () => {
    const d = new URLSearchParams();
    for (const [k, v] of new FormData(form.current!)) if (v && !(k === "sort" && v === "featured")) d.append(k, String(v));
    start(() => router.push(`${path}${d.size ? `?${d}` : ""}`, { scroll: false }));
  };
  const chosen: [string, string, string][] = [
    ...f.cls.map((v) => ["class", v, CLASSES.find((c) => c.slug === v)?.name ?? v] as [string, string, string]),
    ...f.std.map((v) => ["std", String(v), `Std. ${v}`] as [string, string, string]),
    ...f.series.map((v) => ["series", v, SERIES.find((s) => s.slug === v)?.name ?? v] as [string, string, string]),
    ...f.subject.map((v) => ["subject", v, v] as [string, string, string]), ...f.exam.map((v) => ["exam", v, v] as [string, string, string]), ...f.medium.map((v) => ["medium", v, `${v} medium`] as [string, string, string]),
    ...(f.max ? [["max", String(f.max), `Up to ₹${f.max}`] as [string, string, string]] : []), ...(f.inStock ? [["stock", "1", "In stock"] as [string, string, string]] : []),
  ];
  const toggle = (show: boolean) => { panel.current!.dataset.open = String(show); document.documentElement.style.overflow = show ? "hidden" : ""; };
  const remove = (name: string, value: string) => {
    for (const el of form.current!.querySelectorAll<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`)) { if (el instanceof HTMLInputElement) { if (el.value === value) el.checked = false; } else el.value = ""; }
    apply();
  };
  return (
    <form ref={form} action={path} key={JSON.stringify(f)} onChange={apply} onSubmit={(e) => { e.preventDefault(); toggle(false); apply(); }} className="grid gap-x-10 lg:grid-cols-[15rem_1fr]">
      {f.q && <input type="hidden" name="q" value={f.q} />}
      <div ref={panel} data-open="false" role="group" aria-label="Filters" className="hidden bg-white data-[open=true]:fixed data-[open=true]:inset-0 data-[open=true]:z-50 data-[open=true]:block data-[open=true]:overflow-y-auto data-[open=true]:p-5 lg:!block lg:!static lg:!p-0"
        onKeyDown={(e) => { if (e.key === "Escape") toggle(false); }}>
        <div className="mb-4 flex items-center justify-between lg:hidden"><span className="font-display text-xl font-bold text-navy">Filters</span><button type="button" onClick={() => toggle(false)} className="grid size-11 place-items-center" aria-label="Close filters"><X size={24} /></button></div>
        <Group title="Class" name="class" options={CLASSES.filter((c) => facets.cls.includes(c.slug)).map((c) => [c.slug, c.name])} on={f.cls} />
        <Group title="Series" name="series" options={SERIES.filter((s) => facets.series.includes(s.slug)).map((s) => [s.slug, s.name])} on={f.series} />
        <Group title="Subject" name="subject" options={SUBJECTS.filter((s) => facets.subject.includes(s)).map((s) => [s, s])} on={f.subject} />
        <Group title="Exam" name="exam" options={EXAMS.filter((s) => facets.exam.includes(s)).map((s) => [s, s])} on={f.exam} />
        {facets.medium.length > 1 && <Group title="Medium" name="medium" options={MEDIUMS.filter((s) => facets.medium.includes(s)).map((s) => [s, s])} on={f.medium} />}
        <div className="border-t border-line py-4">
          <label className="mb-1.5 block font-display text-[1.0625rem] font-semibold text-navy" htmlFor="f-max">Price</label>
          <select id="f-max" name="max" defaultValue={f.max ?? ""} className="field"><option value="">Any price</option>{[...new Set([250, 300, 350, 450, ...(f.max ? [f.max] : [])])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>Up to ₹{n}</option>)}</select>
        </div>
        <label className="flex min-h-9 items-center gap-2.5 border-t border-line pt-4"><input type="checkbox" name="stock" value="1" defaultChecked={f.inStock} className="size-[1.1rem] accent-blue" />In stock only</label>
        <noscript><button className="btn mt-4 w-full">Apply filters</button></noscript>
        <button className="btn sticky bottom-0 mt-6 w-full lg:!hidden">Show {total} {total === 1 ? "book" : "books"}</button>
      </div>
      <div>
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <p role="status" className="mr-auto w-full font-semibold text-navy sm:w-auto">{total} {total === 1 ? "book" : "books"}</p>
          <button type="button" className="btn btn-line btn-sm !min-h-11 lg:!hidden" onClick={() => toggle(true)}><SlidersHorizontal size={17} aria-hidden />Filters{chosen.length > 0 && ` (${chosen.length})`}</button>
          <label className="ml-auto flex items-center gap-2 sm:ml-0"><span className="sr-only sm:not-sr-only">Sort by</span><select name="sort" defaultValue={f.sort} className="field !w-auto">{SORTS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
        </div>
        {chosen.length > 0 && (
          <ul className="-mt-1 mb-5 flex flex-wrap gap-2">
            {chosen.map(([n, v, t]) => <li key={n + v}><button type="button" onClick={() => remove(n, v)} aria-label={`Remove filter ${t}`} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-sky px-3 text-[0.975rem] font-semibold text-blue-deep hover:bg-[#c9e2fb]">{t}<X size={14} aria-hidden /></button></li>)}
            <li><button type="button" className="link min-h-9 px-2" onClick={() => start(() => router.push(f.q ? `${path}?q=${encodeURIComponent(f.q)}` : path, { scroll: false }))}>Clear all</button></li>
          </ul>
        )}
        <div aria-busy={busy} className={`transition-opacity ${busy ? "opacity-50" : ""}`}>{children}</div>
      </div>
    </form>
  );
}
