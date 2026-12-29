/** Small flat illustrations used on the class cards and the hero. */
const Book = ({ y, c, d }: { y: number; c: string; d: string }) => <g transform={`translate(0 ${y})`}><path d="M10 14 46 4l46 9-36 13Z" fill={c} /><path d="M10 14v12l46 13V26Z" fill={d} /><path d="M56 26 92 13v12L56 39Z" fill="#f4f7fc" /><path d="M56 30 92 17M56 34 92 21" stroke="#b9c7dd" strokeWidth="1.2" /></g>;
export function ClassArt({ kind, className = "" }: { kind: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 84" className={className} aria-hidden>
      {kind === "std-10-ssc" && <><Book y={41} c="#e8413c" d="#b8211f" /><Book y={22} c="#ffc21a" d="#e09a00" /><Book y={3} c="#2f8be6" d="#0f5cc0" /></>}
      {kind === "std-11-science" && <>
        <path d="M48 8h20M52 8v24L32 68a7 7 0 0 0 6 10h40a7 7 0 0 0 6-10L64 32V8" fill="#f1ecff" stroke="#6b4fc6" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /><path d="m43.500 51-10 18a5 5 0 0 0 5 7h39a5 5 0 0 0 5-7l-10-18Z" fill="#8d6be0" /><circle cx="54" cy="63" r="3.500" fill="#fff" opacity=".7" /><circle cx="65" cy="57" r="2.500" fill="#fff" opacity=".7" />
        <path d="M15 34h13M18 34v12L7 69a6 6 0 0 0 5 9h19a6 6 0 0 0 5-9L25 46V34" fill="#e2fbf8" stroke="#0b8589" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><path d="m13.500 60-4 9a4 4 0 0 0 4 6h17a4 4 0 0 0 4-6l-4-9Z" fill="#23c1b4" />
        <circle cx="60" cy="42" r="3" fill="#8d6be0" /></>}
      {kind === "std-12-science" && <g fill="none" stroke="#e0244f" strokeWidth="3.500">{[0, 60, 120].map((a) => <ellipse key={a} cx="50" cy="42" rx="38" ry="14" transform={`rotate(${a} 50 42)`} />)}<circle cx="50" cy="42" r="7" fill="#ffb81c" stroke="none" /><g fill="#e0244f" stroke="none"><circle cx="86" cy="38" r="4.500" /><circle cx="35" cy="12" r="4.500" /><circle cx="33" cy="72" r="4.500" /></g></g>}
      {kind === "computer-books" && <><rect x="19" y="10" width="62" height="46" rx="5" fill="#26365f" /><rect x="24" y="15" width="52" height="36" rx="2" fill="#36a3f7" /><path d="M24 51 58 15h18v36Z" fill="#7cc6fb" /><path d="M10 60h80l7 11a3 3 0 0 1-3 4H6a3 3 0 0 1-3-4Z" fill="#c3cede" /><path d="M42 66h16l2 5H40Z" fill="#8b9ab5" /></>}
    </svg>
  );
}

export const Rays = ({ className = "" }: { className?: string }) => <svg viewBox="0 0 40 40" className={className} aria-hidden><path d="M8 26 4 14M18 20 17 5M27 24 35 12" stroke="#ffb400" strokeWidth="5" strokeLinecap="round" /></svg>;

/** Four thick books lying flat, each labelled with a class. */
export function BookStack({ className = "" }: { className?: string }) {
  const rows = [["Std. 10 SSC", "#0f5cc0", "#083c85", 14], ["Std. 11 Science", "#6a3fb5", "#472585", 4], ["Std. 12 Science", "#c9203f", "#8f1029", 10], ["Computer (Std. 1–10)", "#17863b", "#0c5b25", 0]] as const;
  return (
    <svg viewBox="0 0 330 250" className={className} role="img" aria-label="Books for Std. 10 SSC, Std. 11 Science, Std. 12 Science and Computer Std. 1 to 10">
      <ellipse cx="168" cy="240" rx="160" ry="9" fill="#071c55" opacity=".14" />
      {rows.map(([t, c, d, x], i) => (
        <g key={t} transform={`translate(${x} ${i * 57 + 8})`}>
          <path d="M14 6 232 0 306 9 226 14Z" fill={c} /><path d="M226 14 306 9v42l-80 6Z" fill="#f5f8fd" />
          {[20, 26, 32, 38, 44].map((y) => <path key={y} d={`M228 ${y + 1} 304 ${y - 4}`} stroke="#bccadf" strokeWidth="1.500" />)}
          <path d="M306 7 312 9v45l-86 6-4-4 84-6Z" fill={d} /><path d="M14 6C6 6 4 12 4 31s2 25 10 25l216 3V13Z" fill={c} /><path d="M14 6C6 6 4 12 4 31s2 25 10 25l216 3v-7L18 49c-6 0-6-37 0-37l212 6v-5Z" fill={d} opacity=".45" />
          <text x="121" y="39" textAnchor="middle" fill="#fff" fontFamily="var(--font-display)" fontWeight="700" fontSize={i === 3 ? 19 : 22}>{t}</text>
        </g>
      ))}
    </svg>
  );
}
