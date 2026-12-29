"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
/** A sideways shelf with arrow buttons; swipes on phones. */
export function BookRow({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const move = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });
  const c = "absolute top-[34%] z-10 hidden size-11 place-items-center rounded-full bg-white text-blue-deep shadow-md ring-1 ring-line hover:bg-sky md:grid";
  return (
    <div className="relative md:px-14">
      <button type="button" className={`${c} left-0`} aria-label={`Previous ${label}`} onClick={() => move(-1)}><ChevronLeft aria-hidden /></button>
      <ul ref={ref} aria-label={label} className="noscroll -mx-4 flex snap-x scroll-px-4 gap-6 overflow-x-auto px-4 py-2 md:mx-0 md:scroll-px-0 md:gap-8 md:px-1">{children}</ul>
      <button type="button" className={`${c} right-0`} aria-label={`Next ${label}`} onClick={() => move(1)}><ChevronRight aria-hidden /></button>
    </div>
  );
}
