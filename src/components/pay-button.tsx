"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PayInfo } from "@/app/actions/shop";
import { pay } from "./pay";
export function PayButton({ info, label }: { info: PayInfo; label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  return (
    <div><button className="btn !bg-sun !text-navy" disabled={busy} onClick={async () => {
      setBusy(true); setMsg("");
      try { const r = await pay(info); if (r !== "closed") router.replace(`${info.href}&${r === "paid" ? "placed" : "checking"}=1`); } catch { setMsg("The payment window did not open. Check your connection and try again."); }
      setBusy(false);
    }}>{busy ? "Opening payment…" : label}</button>{msg && <p role="alert" className="mt-2">{msg}</p>}</div>
  );
}
