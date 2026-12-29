import Image from "next/image";
import Link from "next/link";
import { CLASSES, SERIES } from "@/lib/catalogue";
import { getSettings } from "@/lib/settings";
import { POLICIES } from "@/lib/policies";

export async function Footer() {
  const s = await getSettings();
  const col = "space-y-2 [&_a]:inline-block [&_a]:py-0.5 [&_a:hover]:text-sun [&_a:hover]:underline [&_a]:underline-offset-4";
  const h = "mb-3 text-lg !text-white";
  return (
    <footer className="mt-20 bg-blue-deep text-[#dbe8fa]">
      <div className="wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <span className="inline-block rounded-full bg-white p-1.5"><Image src="/brand/seal.png" alt="Shiv Tech Publications, Technology + Science" width={132} height={131} /></span>
          <address className="mt-4 space-y-1 not-italic">
            {s.contactAddress && <p className="max-w-64 whitespace-pre-line">{s.contactAddress}</p>}
            {s.contactPhone && <p><a className="hover:text-sun" href={`tel:${s.contactPhone.replace(/\s/g, "")}`}>{s.contactPhone}</a></p>}
            {s.contactEmail && <p><a className="hover:text-sun" href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a></p>}
          </address>
        </div>
        <nav aria-label="Classes"><h2 className={h}>Shop by class</h2><ul className={col}>{CLASSES.map((c) => <li key={c.slug}><Link href={c.series ? `/series/${c.series}` : `/class/${c.slug}`}>{c.name}</Link></li>)}</ul></nav>
        <nav aria-label="Series"><h2 className={h}>Our series</h2><ul className={col}>{SERIES.map((x) => <li key={x.slug}><Link href={`/series/${x.slug}`}>{x.name}</Link></li>)}</ul></nav>
        <nav aria-label="Help and policies"><h2 className={h}>Help</h2><ul className={col}>
          {[["/track", "Track your order"], ["/catalogue", "Book catalogue"], ["/bulk-orders", "School and bulk orders"], ["/about", "About us"], ["/contact", "Contact us"], ...POLICIES.map((p) => [`/policies/${p.slug}`, p.title])].map(([to, t]) => <li key={to}><Link href={to}>{t}</Link></li>)}
        </ul></nav>
      </div>
      <div className="border-t border-white/15"><p className="wrap py-4 text-[0.95rem]">© {new Date().getFullYear()} Shivtech Publications. All rights reserved.</p></div>
    </footer>
  );
}
