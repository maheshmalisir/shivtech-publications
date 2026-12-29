"use client";
import Link from "next/link";
import { useState } from "react";

export function FeaturedTabs({ tabs, start }: { start?: string; tabs: { id: string; label: string; href: string; content: React.ReactNode }[] }) {
  const [on, setOn] = useState(start ?? tabs[0]?.id);
  const cur = tabs.find((t) => t.id === on) ?? tabs[0];
  if (!cur) return null;
  return (
    <div>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div role="tablist" aria-label="Class" className="noscroll -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0"
          onKeyDown={(e) => {
            const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
            if (!d) return;
            const t = tabs[(tabs.indexOf(cur) + d + tabs.length) % tabs.length]; setOn(t.id); document.getElementById(`tab-${t.id}`)?.focus();
          }}>
          {tabs.map((t) => (
            <button key={t.id} id={`tab-${t.id}`} role="tab" aria-selected={t === cur} aria-controls="featured-panel" tabIndex={t === cur ? 0 : -1} onClick={() => setOn(t.id)}
              className={`min-h-11 shrink-0 rounded-[10px] px-4 font-display text-[1.0625rem] font-semibold transition-colors ${t === cur ? "bg-navy text-white" : "bg-paper text-navy hover:bg-sky"}`}>{t.label}</button>
          ))}
        </div>
        <Link href={cur.href} className="link">See all {cur.label} books</Link>
      </div>
      <div role="tabpanel" id="featured-panel" aria-labelledby={`tab-${cur.id}`} key={cur.id}>{cur.content}</div>
    </div>
  );
}
