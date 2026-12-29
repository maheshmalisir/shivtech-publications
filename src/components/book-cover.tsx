import Image from "next/image";
import { COMPUTER, seriesBy } from "@/lib/catalogue";
import { Shiva } from "./mascot";

export type CoverBook = { title: string; series: string; standard: number; subject: string; exam: string; medium: string; coverUrl: string | null };

/** The uploaded cover, or a stand-in in the house style until there is one. */
export function BookCover({ book, className = "", sizes = "(max-width: 640px) 45vw, 240px", eager }: { book: CoverBook; className?: string; sizes?: string; eager?: boolean }) {
  const s = seriesBy(book.series);
  if (book.coverUrl)
    return <div className={`book bg-paper ${className}`}><Image src={book.coverUrl} alt={`Cover of ${book.title}`} fill sizes={sizes} className="object-cover" loading={eager ? "eager" : "lazy"} /></div>;
  const [first, second] = s.slug === COMPUTER ? ["Computer", "Books"] : s.name.split(" ");
  const topic = s.slug === COMPUTER ? "" : book.subject || book.exam;
  return (
    <div role="img" aria-label={`Cover of ${book.title}`} className={`book select-none text-center font-cover text-white ${className}`} style={{ background: s.color }}>
      <svg viewBox="0 0 90 120" className="absolute inset-0 size-full" aria-hidden>
        <path d="M0 0H90V38L0 78Z" fill="#fff" opacity=".07" /><path d="M0 0H52L0 44Z" fill="#fff" opacity=".07" />
        <path d="M0 109Q46 106 90 76V120H0Z" fill="#ffb81c" /><path d="M0 114Q50 112 90 85V120H0Z" fill="#000" opacity=".16" />
      </svg>
      <div className="absolute left-[8cqw] top-[5cqw] rounded-[2cqw] bg-white px-[2cqw] py-[1.2cqw]"><Image src="/brand/mark.png" alt="" width={56} height={50} className="h-[10cqw] w-auto" /></div>
      <div className="absolute inset-x-[7cqw] top-[21cqw] font-extrabold leading-[0.95] tracking-tight" style={{ fontSize: `${Math.min(17, 150 / second.length)}cqw`, fontStretch: "92%" }}>{first}<br />{second}</div>
      <div className="absolute inset-x-[14cqw] top-[56cqw] border-t-[0.6cqw] border-white/50" />
      <div className="absolute inset-x-[5cqw] top-[60cqw] font-bold leading-[1.05]" style={{ fontSize: "13cqw", fontStretch: "88%" }}>{topic && <>{topic}<br /></>}<span style={{ fontSize: topic ? "8.5cqw" : "13cqw" }}>Std. {book.standard}</span></div>
      <Shiva pose={s.mascot} sizes={sizes} eager={eager} className="!absolute bottom-[3cqw] right-[4cqw] h-[44cqw] w-[44cqw]" />
    </div>
  );
}
