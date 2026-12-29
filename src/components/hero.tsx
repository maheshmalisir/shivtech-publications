"use client";
import { ArrowRight, Pause, Play, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Banner } from "@/db/schema";
import { BookStack, Rays } from "./art";
import { BookCover, type CoverBook } from "./book-cover";
import { Shiva } from "./mascot";

const THEMES: Record<Banner["theme"], { bg: string; shape: string }> = {
  sky: { bg: "#e4f2ff", shape: "#bfe0fd" }, sun: { bg: "#fff3d1", shape: "#ffe08a" }, coral: { bg: "#ffeaee", shape: "#ffc9d4" }, leaf: { bg: "#e3f8e8", shape: "#b5e8c2" },
};

function Slide({ b, books, first }: { b: Banner; books: CoverBook[]; first: boolean }) {
  const t = THEMES[b.theme];
  const H = first ? "h1" : "h2";
  const [plain, strong] = b.title.split("|").map((x) => x.trim());
  if (b.imageUrl)
    return (
      <Link href={b.ctaHref} className="relative block h-full min-h-[24rem]" style={{ background: t.bg }}>
        <Image src={b.imageUrl} alt={`${plain} ${strong ?? ""} ${b.subtitle}`} fill sizes="100vw" className="object-cover" loading={first ? "eager" : "lazy"} />
        {first && <h1 className="sr-only">{plain} {strong}</h1>}
      </Link>
    );
  return (
    <div className="relative h-full overflow-hidden" style={{ background: t.bg }}>
      <svg viewBox="0 0 1000 300" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden><path d="M360 300C480 290 520 60 760 40S960 90 1000 60V300Z" fill={t.shape} opacity=".65" /><path d="M640 300C760 250 820 150 1000 160V300Z" fill="#fff" opacity=".45" /></svg>
      <div className="wrap relative grid h-full items-center md:grid-cols-[1.06fr_1fr] md:gap-4">
        <div className="z-10 pb-2 pt-9 md:pb-14 md:pt-12">
          <div className="relative">
            <Rays className="absolute -left-5 -top-6 hidden size-9 -rotate-[35deg] md:block" />
            <H className="pop !text-[clamp(1.75rem,0.95rem+3.1vw,3.05rem)] font-extrabold italic !leading-[1.15] !tracking-[-0.02em]">{plain}{strong && <><br /><span className="mt-1.5 inline-block rounded-xl bg-sun px-3 py-1 md:-ml-3">{strong}</span></>}</H>
          </div>
          <p className="pop mt-4 max-w-[36ch] text-lg leading-relaxed text-navy md:text-[1.3rem]" style={{ animationDelay: "60ms" }}>{b.subtitle}</p>
          <div className="pop mt-5 flex flex-wrap gap-3" style={{ animationDelay: "120ms" }}>
            <Link href={b.ctaHref} className="btn !min-h-12 !px-6">{b.ctaLabel}<ArrowRight size={19} aria-hidden /></Link>
            {b.cta2Label && b.cta2Href && <Link href={b.cta2Href} className="btn btn-line !min-h-12 !px-6"><ShoppingCart size={19} aria-hidden />{b.cta2Label}</Link>}
          </div>
        </div>
        <div className="relative h-60 sm:h-72 md:h-[25rem]">
          <Shiva pose={b.mascot} eager={first} sizes="(max-width: 768px) 45vw, 340px" className="pop !absolute bottom-[4%] left-0 z-10 h-[90%] w-[46%] md:-left-[6%]" />
          {b.art === "stack" ? <div className="pop absolute bottom-[4%] right-0 w-[59%]" style={{ animationDelay: "160ms" }}><Rays className="absolute -right-1 -top-7 size-9 rotate-[25deg]" /><BookStack className="w-full" /></div>
            : <div className="absolute bottom-[8%] right-[2%] flex w-[56%] items-end" aria-hidden>{books.slice(0, 3).map((k, i) => <div key={k.title} className={`pop ${i ? "-ml-[14%]" : ""}`} style={{ width: "43%", animationDelay: `${160 + i * 70}ms`, zIndex: 3 - i }}><div style={{ transform: `rotate(${[-5, 1, 6][i]}deg) translateY(${[0, -7, 2][i]}%)` }}><BookCover book={k} sizes="220px" eager={first} /></div></div>)}</div>}
        </div>
      </div>
    </div>
  );
}

export function Hero({ slides }: { slides: { banner: Banner; books: CoverBook[] }[] }) {
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const n = slides.length;
  useEffect(() => {
    if (paused || hover || n < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setAt((i) => (i + 1) % n), 6500);
    return () => clearInterval(t);
  }, [paused, hover, n, at]);
  if (!n) return null;
  return (
    <section aria-roledescription="carousel" aria-label="Highlights" className="relative" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
      <div className="slides">
        {slides.map((s, i) => <div key={s.banner.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}`} aria-hidden={i !== at} data-on={i === at}><Slide b={s.banner} books={s.books} first={i === 0} /></div>)}
      </div>
      {n > 1 && (
        <div className="flex items-center justify-center bg-white pt-1 md:absolute md:bottom-2 md:left-[max(1.6rem,calc(50%-37.4rem))] md:z-20 md:bg-transparent">
          {slides.map((s, i) => <button key={s.banner.id} type="button" aria-label={`Slide ${i + 1}`} aria-current={i === at} onClick={() => setAt(i)} className="grid size-8 place-items-center"><span className={`size-3.5 rounded-full border-2 border-blue-deep ${i === at ? "bg-blue-deep" : "bg-white"}`} /></button>)}
          <button type="button" className="grid size-8 place-items-center text-blue-deep" aria-label={paused ? "Play slides" : "Pause slides"} onClick={() => setPaused(!paused)}>{paused ? <Play size={15} fill="currentColor" /> : <Pause size={15} fill="currentColor" />}</button>
        </div>
      )}
    </section>
  );
}
