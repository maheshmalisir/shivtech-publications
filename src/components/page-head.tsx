import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { siteUrl } from "@/lib/settings";
import { JsonLd } from "./json-ld";

export function Crumbs({ items }: { items: [string, string?][] }) {
  const all: [string, string?][] = [["Home", "/"], ...items];
  return (
    <nav aria-label="Breadcrumb" className="text-[0.95rem] text-mute">
      <ol className="flex flex-wrap items-center gap-1">
        {all.map(([t, to], i) => <li key={t} className="flex items-center gap-1">{i > 0 && <ChevronRight size={14} aria-hidden />}{to ? <Link href={to} className="py-1 hover:text-blue-deep hover:underline">{t}</Link> : <span aria-current="page" className="text-navy">{t}</span>}</li>)}
      </ol>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: all.map(([name, to], i) => ({ "@type": "ListItem", position: i + 1, name, ...(to ? { item: siteUrl() + to } : {}) })) }} />
    </nav>
  );
}
