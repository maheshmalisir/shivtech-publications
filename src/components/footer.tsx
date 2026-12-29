import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Brand } from "@/components/header";
import { getSettings, whatsappLink, type Settings } from "@/lib/settings";

type Item = readonly [href: string, label: string];
const COMPANY: Item[] = [["/about", "About us"], ["/contact", "Contact us"], ["/bulk-orders", "Bulk orders"], ["/catalogue", "Book catalogue"]];
const MORE: Item[] = [["/account", "My account"], ["/track", "Track your order"], ["/policies/shipping", "Shipping policy"], ["/policies/returns", "Returns and refunds"], ["/policies/privacy", "Privacy policy"], ["/policies/terms", "Terms of use"]];

const SOCIAL: { key: keyof Settings; name: string; path: string }[] = [
  { key: "socialFacebook", name: "Facebook", path: "M14 8.5V6.6c0-.8.5-1.1 1.2-1.1H17V2.2C16.600 2.100 15.600 2 14.500 2 12 2 10.200 3.600 10.200 6.300v2.200H7.300V12h2.900v10H14V12h2.900l.500-3.500H14Z" },
  { key: "socialInstagram", name: "Instagram", path: "M7.500 2h9A5.500 5.500 0 0 1 22 7.500v9a5.500 5.500 0 0 1-5.500 5.500h-9A5.500 5.500 0 0 1 2 16.500v-9A5.500 5.500 0 0 1 7.500 2Zm0 2A3.500 3.500 0 0 0 4 7.500v9A3.500 3.500 0 0 0 7.500 20h9a3.500 3.500 0 0 0 3.500-3.500v-9A3.500 3.500 0 0 0 16.500 4h-9ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.300-3.500a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400Z" },
  { key: "socialYoutube", name: "YouTube", path: "M4.500 5h15A2.500 2.500 0 0 1 22 7.500v9a2.500 2.500 0 0 1-2.500 2.500h-15A2.500 2.500 0 0 1 2 16.500v-9A2.500 2.500 0 0 1 4.500 5Zm5.500 3.500v7l6-3.500-6-3.500Z" },
  { key: "socialX", name: "X", path: "M3 3h5.600l4.200 5.900L18 3h2.300l-6.500 7.400L21 21h-5.600l-4.600-6.500L5.100 21H2.800l7-8L3 3Zm3.300 1.700 10 14.600h1.500l-10-14.600H6.300Z" },
];

function Column({ title, items }: { title: string; items: Item[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="mb-3 !text-[1.2rem]">{title}</h2>
      <ul className="space-y-1.5">{items.map(([to, label]) => <li key={to}><Link href={to} className="inline-block py-0.5 hover:text-blue hover:underline hover:underline-offset-4">{label}</Link></li>)}</ul>
    </nav>
  );
}

export async function Footer() {
  const s = await getSettings();
  const wa = whatsappLink(s);
  const social = SOCIAL.filter((x) => s[x.key]);
  const row = "flex items-start gap-3 [&_svg]:mt-1 [&_svg]:shrink-0 [&_svg]:text-blue-deep [&_a:hover]:text-blue [&_a:hover]:underline";
  const known = s.contactAddress || s.contactPhone || s.contactEmail || wa;
  return (
    <footer className="mt-20 border-t border-line bg-white">
      <div className="wrap grid gap-x-10 gap-y-10 py-12 md:grid-cols-2 lg:grid-cols-[1.55fr_1.25fr_0.75fr_0.85fr] lg:py-14">
        <div className="md:col-span-2 lg:col-span-1 lg:border-r lg:border-line lg:pr-10">
          <Brand className="w-fit" />
          <p className="mt-5 max-w-xl">Shivtech Publications publishes books for Std. 10 SSC, Std. 11 and 12 Science, and computer books for Std. 1 to 10. Our Shiv series help students prepare for board exams and for JEE, NEET and MHT-CET.</p>
          {social.length > 0 && <ul className="mt-5 -ml-2.5 flex gap-1">{social.map((x) => <li key={x.key}><a href={s[x.key]} target="_blank" rel="noopener" aria-label={`Shivtech Publications on ${x.name}`} className="grid size-11 place-items-center rounded-full text-mute hover:bg-sky hover:text-blue-deep"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" fillRule="evenodd" aria-hidden><path d={x.path} /></svg></a></li>)}</ul>}
        </div>
        <div className="md:col-span-2 lg:col-span-1">
          <h2 className="mb-3 !text-[1.2rem]">Contact info</h2>
          <address className="space-y-3 not-italic">
            {s.contactAddress && <p className={row}><MapPin size={20} aria-hidden /><span className="max-w-72 whitespace-pre-line">{s.contactAddress}</span></p>}
            {s.contactPhone && <p className={row}><Phone size={20} aria-hidden /><a href={`tel:${s.contactPhone.replace(/\s/g, "")}`}>{s.contactPhone}</a></p>}
            {wa && <p className={row}><MessageCircle size={20} aria-hidden /><a href={wa}>{s.contactWhatsapp} (WhatsApp)</a></p>}
            {s.contactEmail && <p className={row}><Mail size={20} aria-hidden /><a className="[overflow-wrap:anywhere]" href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a></p>}
            {!known && <p className={row}><Mail size={20} aria-hidden /><Link href="/contact">Send us a message</Link></p>}
          </address>
        </div>
        <div className="grid grid-cols-2 gap-x-6 md:col-span-2 lg:contents"><Column title="Company" items={COMPANY} /><Column title="More info" items={MORE} /></div>
      </div>
      <div className="border-t border-line">
        <div className="wrap py-5">
          <p className="font-medium text-navy">Copyright © {new Date().getFullYear()} <span className="text-blue-deep">Shivtech Publications.</span> All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
