import Image from "next/image";
import { MASCOTS } from "@/lib/catalogue";
/** Shiva, always from the official artwork. Never recolour or redraw. */
export function Shiva({ pose, className = "", sizes = "320px", eager }: { pose: string; className?: string; sizes?: string; eager?: boolean }) {
  const src = MASCOTS.includes(pose) ? pose : "backpack";
  return (
    <span className={`relative block ${className}`}>
      <Image src={`/mascot/${src}.webp`} alt="" fill sizes={sizes} className="object-contain object-bottom" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} />
    </span>
  );
}
