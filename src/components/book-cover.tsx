import Image from "next/image";
import { seriesBy } from "@/lib/catalogue";
import { Shiva } from "./mascot";

export type CoverBook = { title: string; series: string; standard: number; subject: string; exam: string; medium: string; coverUrl: string | null };

/** The big word on a stand-in cover: the subject, or the exam when the book is not for one subject. */
const coverName = (b: CoverBook) => b.subject || b.exam || "Science";

const POSE: Record<string, string> = { Physics: "idea", Chemistry: "observe", Maths: "think", Biology: "observe", Science: "idea", Computer: "laptop", English: "books", Marathi: "books", Hindi: "books", "Social Sciences": "globe" };
const computerPose = ["laptop", "tablet", "desk", "sign", "teacher"];

function Pattern({ subject }: { subject: string }) {
  const s = { fill: "none", stroke: "#fff", strokeWidth: 1.1, opacity: 0.3 };
  const hex = (x: number, y: number, r: number) => Array.from({ length: 6 }, (_, i) => `${(x + r * Math.sin((i * Math.PI) / 3)).toFixed(1)},${(y + r * Math.cos((i * Math.PI) / 3)).toFixed(1)}`).join(" ");
  return (
    <svg viewBox="0 0 90 120" className="absolute inset-0 size-full" aria-hidden>
      <g {...s}>
        {subject === "Physics" || subject === "Science" ? [0, 60, 120].map((a) => <ellipse key={a} cx="68" cy="52" rx="40" ry="14" transform={`rotate(${a} 68 52)`} />)
          : subject === "Chemistry" ? [[62, 40], [79.3, 40], [70.6, 55], [88, 55], [79.3, 70], [53.3, 55]].map(([x, y]) => <polygon key={`${x}${y}`} points={hex(x, y, 10)} />)
          : subject === "Maths" ? <><path d="M30 20V120M-5 92H95" /><path d="M8 24C26 120 40 120 60 24M30 92C50 60 70 60 95 30" /></>
          : subject === "Biology" ? <>{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${54 + (i % 2) * 14} ${24 + i * 13}h${22 - (i % 2) * 28}`} />)}<path d="M50 14C84 34 44 54 68 74S52 104 66 118M80 14C46 34 86 54 62 74S78 104 64 118" /></>
          : subject === "Computer" ? <><path d="M88 34H60V52H40M88 44H70V66H50V82M88 54H80V96" /><circle cx="38" cy="52" r="2.4" /><circle cx="50" cy="85" r="2.4" /><circle cx="80" cy="99" r="2.4" /></>
          : [30, 40, 50, 60, 70, 80].map((y) => <path key={y} d={`M40 ${y}H95`} />)}
      </g>
    </svg>
  );
}

export function BookCover({ book, className = "", sizes = "(max-width: 640px) 45vw, 240px", eager }: { book: CoverBook; className?: string; sizes?: string; eager?: boolean }) {
  const s = seriesBy(book.series);
  if (book.coverUrl)
    return <div className={`book bg-paper ${className}`}><Image src={book.coverUrl} alt={`Cover of ${book.title}`} fill sizes={sizes} className="object-cover" loading={eager ? "eager" : "lazy"} /></div>;
  const name = coverName(book);
  const longest = Math.max(...name.split(" ").map((w) => w.length));
  const pose = book.subject === "Computer" ? computerPose[book.standard % 5] : (book.subject && POSE[book.subject]) || s.mascot;
  return (
    <div role="img" aria-label={`Cover of ${book.title}`} className={`book select-none font-display ${className}`} style={{ background: s.color, color: "#fff" }}>
      <Pattern subject={book.subject || ({ NEET: "Biology", JEE: "Maths", "MHT-CET": "Chemistry", SSC: "Science" }[book.exam] ?? "Physics")} />
      <div className="absolute inset-x-0 top-0 flex items-center gap-[3cqw] bg-white pl-[9cqw] pr-[5cqw]" style={{ height: "19cqw", color: s.ink }}>
        <Image src="/brand/mark.png" alt="" width={56} height={50} className="h-[13cqw] w-auto" />
        <span className="font-bold leading-[1]" style={{ fontSize: s.name.length > 18 ? "6.6cqw" : "8.6cqw" }}>{s.name}</span>
      </div>
      <div className="absolute left-[10cqw] right-[5cqw] top-[25cqw]">
        <div className="font-extrabold leading-[0.92] tracking-tight" style={{ fontSize: `${Math.min(book.subject ? 19 : 27, 118 / longest)}cqw`, fontStretch: "82%" }}>{name}</div>
        <div className="mt-[2.5cqw] font-semibold leading-none" style={{ fontSize: "6cqw" }}>{book.subject ? book.exam : ""}{book.medium && ` ${book.medium} medium`}</div>
      </div>
      <div className="absolute bottom-[3cqw] left-[9cqw] leading-none">
        <div className="font-semibold" style={{ fontSize: "8cqw" }}>Std.</div>
        <div className="font-extrabold tracking-tighter" style={{ fontSize: "38cqw", lineHeight: 0.82, fontStretch: "78%" }}>{book.standard}</div>
      </div>
      <div className="absolute -right-[14cqw] -bottom-[16cqw] size-[74cqw] rounded-full" style={{ background: s.tint }} />
      <Shiva pose={pose} sizes={sizes} eager={eager} className="!absolute bottom-[3cqw] right-[2cqw] h-[56cqw] w-[54cqw]" />
    </div>
  );
}
