"use client";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Banner } from "@/db/schema";
import { BookCover, type CoverBook } from "./book-cover";
import { Shiva } from "./mascot";

export const BANNER_THEMES: Record<Banner["theme"], { bg: string; shape: string }> = {
  sky: { bg: "#dfeffe", shape: "#b9dcfb" }, sun: { bg: "#ffedbf", shape: "#ffd76a" }, coral: { bg: "#ffe0d8", shape: "#ffb9a8" }, leaf: { bg: "#dbf3de", shape: "#aadfb2" },
};

export function BannerSlide({ b, books, first }: { b: Banner; books: CoverBook[]; first?: boolean }) {
  const t = BANNER_THEMES[b.theme];
  const H = first ? "h1" : "h2";
  if (b.imageUrl)
    return (
      <Link href={b.ctaHref} className="relative block h-full min-h-[24rem] md:min-h-[27rem]" style={{ background: t.bg }}>
        <Image src={b.imageUrl} alt={`${b.title}. ${b.subtitle}`} fill sizes="100vw" className="object-cover" loading={first ? "eager" : "lazy"} />
        {first && <h1 className="sr-only">{b.title}</h1>}
      </Link>
    );
  return (
    <div className="relative h-full overflow-hidden" style={{ background: t.bg }}>
      <div className="wrap grid h-full items-end gap-2 md:grid-cols-[1fr_1.05fr] md:items-stretch md:gap-8">
        <div className="z-10 self-center pb-3 pt-9 md:py-16">
          <H className="pop max-w-[15ch] !text-[clamp(2.1rem,1.35rem+3.3vw,3.75rem)] !leading-[1.04]">{b.title}</H>
          <p className="pop mt-4 max-w-[36ch] text-[1.15rem] leading-relaxed md:text-xl" style={{ animationDelay: "60ms" }}>{b.subtitle}</p>
          <Link href={b.ctaHref} className="btn pop mt-6 !min-h-12 !px-6 !text-lg" style={{ animationDelay: "120ms" }}>{b.ctaLabel}</Link>
        </div>
        <div className="relative h-56 sm:h-72 md:h-[27rem]">
          <div className="absolute inset-x-[4%] bottom-0 h-[86%] rounded-t-[50%]" style={{ background: t.shape }} aria-hidden />
          <div className="absolute bottom-[7%] left-[2%] flex w-[60%] items-end md:left-0" aria-hidden>
            {books.slice(0, 3).map((k, i) => (
              <div key={k.title} className={`pop ${i ? "-ml-[13%]" : ""}`} style={{ width: "42%", animationDelay: `${160 + i * 70}ms`, zIndex: 3 - i }}>
                <div style={{ transform: `rotate(${[-5, 1, 6][i]}deg) translateY(${[0, -7, 2][i]}%)` }}><BookCover book={k} sizes="220px" eager={first} /></div>
              </div>
            ))}
          </div>
          <Shiva pose={b.mascot} eager={first} sizes="(max-width: 768px) 50vw, 420px" className="pop !absolute bottom-[3%] right-0 h-[88%] w-[48%]" />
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
  const c = "grid size-11 place-items-center rounded-full bg-white text-navy shadow-sm hover:bg-sky";
  return (
    <section aria-roledescription="carousel" aria-label="Highlights" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
      <div className="slides">
        {slides.map((s, i) => <div key={s.banner.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}`} aria-hidden={i !== at} data-on={i === at}><BannerSlide b={s.banner} books={s.books} first={i === 0} /></div>)}
      </div>
      {n > 1 && (
        <div className="wrap relative z-20 -mt-[1.375rem] flex justify-center gap-2 md:justify-start">
          <button type="button" className={c} aria-label="Previous slide" onClick={() => setAt((at + n - 1) % n)}><ChevronLeft size={20} /></button>
          <button type="button" className={c} aria-label={paused ? "Play slides" : "Pause slides"} onClick={() => setPaused(!paused)}>{paused ? <Play size={17} /> : <Pause size={17} />}</button>
          <button type="button" className={c} aria-label="Next slide" onClick={() => setAt((at + 1) % n)}><ChevronRight size={20} /></button>
        </div>
      )}
    </section>
  );
}
