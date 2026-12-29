import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/enquiry-forms";
import { Crumbs } from "@/components/page-head";
import { getSettings } from "@/lib/settings";
export const metadata: Metadata = { title: "Contact us", description: "Contact Shivtech Publications about books, orders or school supplies.", alternates: { canonical: "/contact" } };
export default async function Contact() {
  const s = await getSettings();
  const wa = s.contactWhatsapp.replace(/\D/g, "");
  return (
    <div className="wrap max-w-5xl pt-5"><Crumbs items={[["Contact us"]]} /><h1 className="mb-8 mt-3">Contact us</h1>
      <div className="grid gap-12 md:grid-cols-[1.3fr_1fr]"><ContactForm />
        <div className="space-y-5 text-lg">
          {s.contactPhone && <p><strong className="block font-semibold text-navy">Phone</strong><a className="link" href={`tel:${s.contactPhone.replace(/\s/g, "")}`}>{s.contactPhone}</a></p>}
          {wa && <p><strong className="block font-semibold text-navy">WhatsApp</strong><a className="link" href={`https://wa.me/${wa.length === 10 ? `91${wa}` : wa}`}>{s.contactWhatsapp}</a></p>}
          {s.contactEmail && <p><strong className="block font-semibold text-navy">Email</strong><a className="link" href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a></p>}
          {s.contactAddress && <p className="whitespace-pre-line"><strong className="block font-semibold text-navy">Address</strong>{s.contactAddress}</p>}
          <p><strong className="block font-semibold text-navy">Ordering for a school?</strong><Link className="link" href="/bulk-orders">Ask for a quotation</Link></p>
          <p><strong className="block font-semibold text-navy">Where is my order?</strong><Link className="link" href="/track">Track it here</Link></p>
        </div></div></div>
  );
}
