import { ArrowRight, Award, BookOpen, BookOpenCheck, ClipboardCheck, GraduationCap, Laptop, Lightbulb, MonitorSmartphone, School, Target, Users, UsersRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ClassArt } from "@/components/art";
import { Price } from "@/components/book-card";
import { BookCover, type CoverBook } from "@/components/book-cover";
import { BookRow } from "@/components/book-row";
import { AddButton, WishButton } from "@/components/buy";
import { Hero } from "@/components/hero";
import { JsonLd } from "@/components/json-ld";
import { Shiva } from "@/components/mascot";
import type { Book } from "@/db/schema";
import { bestsellers, homeBooks, liveBanners } from "@/lib/books";
import { classOf, CLASSES, COMPUTER, SERIES, seriesBy } from "@/lib/catalogue";
import { getSettings, siteUrl } from "@/lib/settings";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Three covers that belong with a banner, chosen from where its button leads. */
function booksFor(href: string, all: Book[]) {
  const slug = href.split("/").pop();
  const same = all.filter((b) => b.series === slug || classOf(b).slug === slug);
  const mixed = SERIES.flatMap((s) => all.filter((b) => b.series === s.slug).slice(0, 1));
  return (same.length ? same : mixed).slice(0, 3);
}
const computerCover = (standard: number): CoverBook => ({ title: `Computer book for Std. ${standard}`, series: COMPUTER, standard, subject: "Computer", exam: "", medium: "", coverUrl: null });

const FEATURES = [
  { I: BookOpenCheck, t: "Curriculum Aligned", d: "As per Maharashtra State Board syllabus" }, { I: Target, t: "Exam Focused", d: "Board and entrance examination preparation" },
  { I: Lightbulb, t: "Concept Clarity", d: "Simple, structured and student-friendly content" }, { I: Award, t: "Trusted by Teachers", d: "Preferred by students, parents and schools" },
];
const CLASS_LOOK = [{ bg: "#e3f1fe", go: "#4d9fe8" }, { bg: "#eee8fc", go: "#8d6be0" }, { bg: "#ffe7ed", go: "#e8718f" }, { bg: "#e3f8e8", go: "#5abf7c" }];
const MAIN_SERIES = [{ slug: "shiv-margdarshan", I: BookOpen }, { slug: "shiv-aarambh", I: Target }, { slug: "shiv-prayaas", I: ClipboardCheck }, { slug: COMPUTER, I: Laptop }];

const Title = ({ id, children, href, more }: { id: string; children: React.ReactNode; href: string; more: string }) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6"><h2 id={id} className="rule">{children}</h2><Link href={href} className="more">{more}<ArrowRight size={18} aria-hidden /></Link></div>
);

export default async function Home() {
  const [all, best, banners, s] = await Promise.all([homeBooks(), bestsellers(10), liveBanners(), getSettings()]);
  const hasComputer = all.filter((b) => b.series === COMPUTER);
  const others = SERIES.filter((x) => !MAIN_SERIES.some((m) => m.slug === x.slug));
  const portals = [
    { t: "Classes Login", d: "For Shiv Science Classes", href: s.portalClasses, I: GraduationCap, c: "#0f7be0", bg: "#eef6ff" }, { t: "Schools Login", d: "For partner schools and institutions", href: s.portalSchools, I: School, c: "#e07b00", bg: "#fff7ea" },
    { t: "Students Login", d: "Study material, assignments and more", href: s.portalStudents, I: Users, c: "#1c9a52", bg: "#ecfaf0" }, { t: "Parents Login", d: "Progress, attendance and updates", href: s.portalParents, I: UsersRound, c: "#d4183d", bg: "#fff0f3" },
  ];
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [
        { "@type": "Organization", "@id": `${siteUrl()}/#org`, name: "Shivtech Publications", url: siteUrl(), logo: `${siteUrl()}/brand/icon-512.png` },
        { "@type": "WebSite", name: "Shivtech Publications", url: siteUrl(), publisher: { "@id": `${siteUrl()}/#org` } },
      ] }} />
      {!banners.length && <h1 className="sr-only">Shivtech Publications bookstore</h1>}
      <Hero slides={banners.map((banner) => ({ banner, books: booksFor(banner.ctaHref, all) }))} />

      <section aria-label="Why our books" className="border-b border-line bg-white py-6 shadow-[0_6px_16px_-12px_rgb(7_28_85/0.35)]">
        <ul className="wrap grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-line">
          {FEATURES.map(({ I, t, d }) => <li key={t} className="flex items-center gap-4 lg:justify-center lg:px-3"><I size={42} strokeWidth={1.7} className="shrink-0 text-[#f09a00]" aria-hidden /><div className="leading-snug"><h2 className="!text-[1.1rem]">{t}</h2><p className="max-w-[24ch]">{d}</p></div></li>)}
        </ul>
      </section>

      <section aria-labelledby="by-class" className="wrap pt-9">
        <Title id="by-class" href="/books" more="View All Books">Shop by Standard</Title>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CLASSES.map((c, i) => (
            <li key={c.slug}><Link href={c.series ? `/series/${c.series}` : `/class/${c.slug}`} className="group flex h-full min-h-36 items-center gap-3.5 rounded-2xl p-4 pr-3" style={{ background: CLASS_LOOK[i].bg }}>
              <ClassArt kind={c.slug} className="w-[5.75rem] shrink-0" />
              <span className="flex grow flex-col self-stretch"><span className="font-display text-[1.35rem] font-bold leading-[1.1] text-navy">{c.series ? <>Computer Books<span className="block text-base">Std. 1 to 10</span></> : c.name}</span><span className="mt-1.5 leading-snug">{c.line.replace(/\.$/, "")}</span><span className="go ml-auto mt-auto" style={{ background: CLASS_LOOK[i].go }}><ArrowRight size={18} aria-hidden /></span></span>
            </Link></li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="series" className="wrap pt-11">
        <Title id="series" href="/series" more="Explore All Series">Our Publication Series</Title>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MAIN_SERIES.map(({ slug, I }) => {
            const x = seriesBy(slug), b = all.find((k) => k.series === slug) ?? computerCover(5);
            return (
              <li key={slug}><Link href={`/series/${slug}`} className="group flex h-full flex-col rounded-2xl p-5" style={{ background: x.tint }}>
                <span className="flex items-center gap-3"><I size={38} strokeWidth={2} style={{ color: x.accent }} className="shrink-0" aria-hidden /><span className="font-display text-[1.3rem] font-bold leading-[1.12]" style={{ color: x.ink }}>{x.name}{slug !== COMPUTER && " Series"}</span></span>
                <span className="mt-3 grid grow grid-cols-[1fr_47%] gap-3"><span className="flex flex-col"><span className="leading-snug text-navy">{x.line}</span><span className="go mt-auto" style={{ background: x.accent }}><ArrowRight size={18} aria-hidden /></span></span><span className="block pr-2"><span className="lift block"><BookCover book={b} sizes="150px" className="turned" /></span></span></span>
              </Link></li>
            );
          })}
        </ul>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {others.map((x) => <li key={x.slug}><Link href={`/series/${x.slug}`} className="group flex h-full items-center gap-3 rounded-xl border border-line bg-white p-3 hover:border-blue"><span className="h-12 w-9 shrink-0 rounded-[2px_4px_4px_2px]" style={{ background: x.color }} aria-hidden /><span className="leading-tight"><span className="block font-display text-[1.05rem] font-bold text-navy">{x.name}</span><span className="text-[0.95rem]">{x.line.replace(/\.$/, "")}</span></span></Link></li>)}
        </ul>
      </section>

      {best.length > 0 && (
        <section aria-labelledby="best" className="wrap pt-11">
          <Title id="best" href="/books?sort=bestselling" more="View All Bestsellers">Bestselling Books</Title>
          <BookRow label="bestselling books">
            {best.map((b) => (
              <li key={b.id} className="group relative flex w-40 shrink-0 snap-start flex-col text-center sm:w-44">
                <div className="pr-3 pb-5"><div className="lift"><BookCover book={b} sizes="180px" className="turned" /></div></div>
                <h3 className="!text-[1.0625rem] !leading-snug"><Link href={`/books/${b.slug}`} className="after:absolute after:inset-0 after:content-['']">{b.title}</Link></h3>
                <div className="relative z-10 mt-auto flex items-center justify-center gap-1"><Price mrp={b.mrp} price={b.price} /><WishButton id={b.id} title={b.title} /></div>
                <div className="relative z-10"><AddButton small id={b.id} title={b.title} stock={b.stock} /></div>
              </li>
            ))}
          </BookRow>
        </section>
      )}

      <section aria-labelledby="computer" className="wrap pt-12">
        <div className="relative grid items-center gap-x-6 overflow-hidden rounded-[20px] bg-[#cfe7fd] px-6 md:grid-cols-[auto_1fr_auto] lg:px-8">
          <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden><path d="M0 150C180 90 260 200 470 180S780 60 1000 110V200H0Z" fill="#a5d2fa" opacity=".7" /></svg>
          <Shiva pose="laptop" sizes="240px" className="mx-auto mt-5 h-44 w-52 md:mt-4 md:h-52" />
          <div className="relative py-4 text-center md:py-6"><h2 id="computer" className="!text-[clamp(1.6rem,1.2rem+1.4vw,2.2rem)] font-extrabold italic">Computer Books<br />for Std. 1 to 10</h2><Link href={`/series/${COMPUTER}`} className="btn mt-4">{hasComputer.length ? "See the books" : "Know more"}<ArrowRight size={18} aria-hidden /></Link></div>
          <div className="relative flex items-center justify-center gap-6 pb-6 md:py-6">
            <ul className="space-y-1.5 rounded-xl bg-white/70 px-4 py-3 text-navy">{["As per latest syllabus", "Activity-based learning", "Step-by-step practice", "Builds digital skills"].map((t) => <li key={t} className="flex items-center gap-2"><svg viewBox="0 0 20 20" className="size-5 shrink-0" aria-hidden><circle cx="10" cy="10" r="10" fill="#1fa347" /><path d="m5.500 10.500 3 3 6-6.500" fill="none" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" /></svg>{t}</li>)}</ul>
            <div className="hidden w-32 pr-3 lg:block"><BookCover book={hasComputer[0] ?? computerCover(5)} sizes="130px" className="turned" /></div>
          </div>
        </div>
      </section>

      <section aria-labelledby="portal" className="wrap pt-8">
        <div className="grid gap-6 rounded-[20px] bg-[#e4f0fd] p-5 lg:grid-cols-[17rem_1fr] lg:p-6">
          <div className="flex items-start gap-4 lg:border-r lg:border-[#bcd3ee] lg:pr-5"><MonitorSmartphone size={52} strokeWidth={1.7} className="shrink-0 text-blue" aria-hidden /><div><h2 id="portal" className="!text-2xl">Access Your ERP Portal</h2><p className="mt-1.5 leading-snug">A unified platform for classes, schools, students and parents.</p></div></div>
          <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {portals.map(({ t, d, href, I, c, bg }) => {
              const body = <><I size={34} strokeWidth={2} style={{ color: c }} aria-hidden /><span className="mt-1.5 block font-display text-[1.15rem] font-bold text-navy">{t}</span><span className="mb-3 block leading-snug">{d}</span>{href ? <span className="go ml-auto mt-auto" style={{ background: c }}><ArrowRight size={18} aria-hidden /></span> : <span className="tag mt-auto self-start !bg-white !text-navy ring-1 ring-line">Coming soon</span>}</>;
              const cls = "group flex h-full flex-col rounded-2xl border-2 border-white p-3.5 shadow-sm sm:p-4";
              return <li key={t}>{href ? <a href={href} className={cls} style={{ background: bg }}>{body}</a> : <div className={cls} style={{ background: bg }}>{body}</div>}</li>;
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="schools" className="wrap pt-8">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4 rounded-[20px] bg-sun-soft px-6 pt-5 md:flex-nowrap md:px-9 md:pt-0">
          <div className="grow md:py-7"><h2 id="schools" className="!text-2xl">Buying for a school, class or library?</h2><p className="mt-1 text-lg">Send us the titles and number of copies. Our team will reply with a quotation.</p></div>
          <Link href="/bulk-orders" className="btn shrink-0">Request a quotation</Link><Shiva pose="teacher" sizes="220px" className="mx-auto h-36 w-48 shrink-0 md:mx-0 md:self-end" />
        </div>
      </section>
    </>
  );
}
