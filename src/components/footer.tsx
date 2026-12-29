import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { CLASSES, SERIES } from "@/lib/catalogue";
import { getSettings } from "@/lib/settings";
import { POLICIES } from "@/lib/policies";

type Item = readonly [href: string, label: string];

function Column({ title, items, wide }: { title: string; items: readonly Item[]; wide?: boolean }) {
  return (
    <nav aria-label={title} className={wide ? "col-span-2 sm:col-span-1" : undefined}>
      <h2 className="mb-4 text-[1.0625rem] !font-semibold !tracking-normal !text-white">{title}</h2>
      <ul className={wide ? "grid grid-cols-2 gap-x-6 gap-y-1" : "space-y-1"}>
        {items.map(([to, label]) => <li key={to}><Link href={to} className="inline-block py-1 leading-snug hover:text-white hover:underline hover:underline-offset-4">{label}</Link></li>)}
      </ul>
    </nav>
  );
}

export async function Footer() {
  const s = await getSettings();
  const contact = "flex items-start gap-2.5 [&_svg]:mt-1 [&_svg]:shrink-0 [&_svg]:text-sun";
  const wa = s.contactWhatsapp.replace(/\D/g, "");
  return (
    <footer className="mt-20 bg-navy text-[#c3d0ea]">
      <div className="wrap grid gap-x-12 gap-y-10 py-14 lg:grid-cols-[14.5rem_1fr] xl:grid-cols-[19rem_1fr] xl:gap-x-20">
        <div>
          <Link href="/" className="inline-flex items-center gap-3.5">
            <span className="shrink-0 rounded-full bg-white p-1"><Image src="/brand/seal.png" alt="" width={72} height={71} /></span>
            <span className="font-display leading-none text-white"><span className="block text-[1.6rem] font-bold">Shivtech</span><span className="mt-1 block text-[1.05rem] font-medium">Publications</span></span>
          </Link>
          <p className="mt-5 max-w-sm">Books for SSC, HSC, JEE, NEET and MHT-CET preparation, and computer books for Std. 1 to 10.</p>
          {(s.contactAddress || s.contactPhone || wa || s.contactEmail) && <address className="mt-5 space-y-2 not-italic [&_a:hover]:text-white [&_a:hover]:underline">
            {s.contactAddress && <p className={contact}><MapPin size={18} aria-hidden /><span className="max-w-64 whitespace-pre-line">{s.contactAddress}</span></p>}
            {s.contactPhone && <p className={contact}><Phone size={18} aria-hidden /><a href={`tel:${s.contactPhone.replace(/\s/g, "")}`}>{s.contactPhone}</a></p>}
            {wa && <p className={contact}><MessageCircle size={18} aria-hidden /><a href={`https://wa.me/${wa}`}>WhatsApp {s.contactWhatsapp}</a></p>}
            {s.contactEmail && <p className={contact}><Mail size={18} aria-hidden /><a className="break-all" href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a></p>}
          </address>}
          <Link href="/contact" className="mt-6 inline-flex min-h-11 items-center rounded-full border border-white/40 px-5 font-display font-semibold text-white transition-colors hover:border-white hover:bg-white hover:text-navy">Contact us</Link>
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-[1fr_1.7fr_1fr]">
          <Column title="Shop" items={[...CLASSES.map((c) => [c.series ? `/series/${c.series}` : `/class/${c.slug}`, c.series ? "Computer Books" : c.name] as const), ["/books", "All books"], ["/catalogue", "Book catalogue"]]} />
          <div className="order-last col-span-2 sm:order-none sm:col-span-1"><Column title="Our series" wide items={SERIES.map((x) => [`/series/${x.slug}`, x.name.replace("Shivtech ", "")] as const)} /></div>
          <Column title="Help" items={[["/track", "Track your order"], ["/account", "Your account"], ["/bulk-orders", "Bulk orders"], ["/about", "About us"]]} />
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-col gap-x-8 gap-y-3 py-5 text-[0.95rem] lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 lg:order-last">{POLICIES.map((p) => <li key={p.slug}><Link href={`/policies/${p.slug}`} className="inline-block py-1 hover:text-white hover:underline hover:underline-offset-4">{p.title}</Link></li>)}</ul>
          <p>© {new Date().getFullYear()} Shivtech Publications. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
