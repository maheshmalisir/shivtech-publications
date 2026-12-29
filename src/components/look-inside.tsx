"use client";
import { BookOpen, ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { BookCover, type CoverBook } from "./book-cover";

export function LookInside({ book, contents, pages, pdf }: { book: CoverBook; contents: string[]; pages: string[]; pdf: string | null }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState(0);
  const sheets: { label: string; node: React.ReactNode }[] = [
    { label: "Cover", node: <BookCover book={book} sizes="480px" className="w-full" /> },
    ...(contents.length ? [{ label: "Contents", node: (
      <div className="aspect-[3/4] overflow-y-auto rounded bg-white p-[8%] text-left shadow-lg"><p className="font-display text-2xl font-bold text-navy">Contents</p>
        <ol className="mt-3 list-decimal pl-6 leading-snug marker:font-semibold marker:text-navy">{contents.map((c) => <li key={c} className="py-1">{c}</li>)}</ol></div>) }] : []),
    ...pages.map((p, i) => ({ label: `Sample page ${i + 1}`, node: <div className="relative aspect-[3/4] rounded bg-white shadow-lg"><Image src={p} alt={`Sample page ${i + 1} of ${book.title}`} fill sizes="480px" className="object-contain" /></div> })),
  ];
  if (sheets.length < 2 && !pdf) return null;
  const n = sheets.length;
  const nav = "grid size-12 shrink-0 place-items-center rounded-full bg-white text-navy hover:bg-sky disabled:opacity-40";
  return (
    <>
      <button type="button" className="btn btn-line w-full" onClick={() => { setAt(n > 1 ? 1 : 0); ref.current?.showModal(); }}><BookOpen size={18} aria-hidden />Look inside</button>
      <dialog ref={ref} aria-label={`Look inside ${book.title}`} className="m-auto w-full max-w-2xl bg-transparent p-3" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") setAt((i) => Math.min(n - 1, i + 1)); if (e.key === "ArrowLeft") setAt((i) => Math.max(0, i - 1)); }}>
        <div className="mb-3 flex items-center justify-between gap-3 text-white"><p aria-live="polite" className="font-semibold">{sheets[at].label} <span className="font-normal opacity-80">({at + 1} of {n})</span></p>
          <button type="button" className={nav} onClick={() => ref.current?.close()} aria-label="Close preview"><X size={22} /></button></div>
        <div className="mx-auto w-full" style={{ maxWidth: "min(30rem, 58dvh)" }}>{sheets[at].node}</div>
        <div className="mt-4 flex items-center justify-center gap-4">
          <button type="button" className={nav} disabled={at === 0} onClick={() => setAt(at - 1)} aria-label="Previous page"><ChevronLeft /></button>
          {pdf && <a href={pdf} target="_blank" rel="noopener" className="btn !bg-sun !text-navy">Open sample PDF</a>}
          <button type="button" className={nav} disabled={at === n - 1} onClick={() => setAt(at + 1)} aria-label="Next page"><ChevronRight /></button>
        </div>
      </dialog>
    </>
  );
}
