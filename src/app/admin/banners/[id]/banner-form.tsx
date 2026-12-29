"use client";
import Image from "next/image";
import { useState } from "react";
import { ActionForm, Field, type Action } from "@/components/form";
import type { Banner } from "@/db/schema";
import { MASCOTS } from "@/lib/catalogue";
export function BannerForm({ action, b }: { action: Action; b: Banner | null }) {
  const [pose, setPose] = useState(b?.mascot ?? "backpack");
  return (
    <ActionForm action={action} submit="Save banner" busy="Saving…">{(s) => <div className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
      {b && <input type="hidden" name="id" value={b.id} />}
      <Field state={s} label="Heading" name="title" required defaultValue={b?.title} hint="Put | before the part to highlight in yellow" className="sm:col-span-2" /><Field state={s} label="Text" name="subtitle" defaultValue={b?.subtitle} className="sm:col-span-2" />
      <Field state={s} label="Button text" name="ctaLabel" required defaultValue={b?.ctaLabel ?? "Shop now"} /><Field state={s} label="Button opens" name="ctaHref" required defaultValue={b?.ctaHref ?? "/books"} hint="For example /series/shiv-sure" />
      <Field state={s} label="Second button text" name="cta2Label" defaultValue={b?.cta2Label} /><Field state={s} label="Second button opens" name="cta2Href" defaultValue={b?.cta2Href} />
      <Field state={s} label="Books shown" name="art" required options={[["covers", "Three covers"], ["stack", "Stack labelled by class"]]} defaultValue={b?.art} />
      <Field state={s} label="Colour" name="theme" required options={[["sky", "Sky blue"], ["sun", "Sunny yellow"], ["coral", "Coral"], ["leaf", "Leaf green"]]} defaultValue={b?.theme} /><Field state={s} label="Position" name="sort" type="number" required defaultValue={b?.sort ?? 10} hint="Lower numbers come first" />
      <fieldset className="sm:col-span-2"><legend className="label">Shiva</legend><div className="flex flex-wrap gap-2">{MASCOTS.map((m) => <label key={m} className={`rounded-lg p-1.5 ring-2 ${pose === m ? "bg-sky ring-blue" : "ring-line"}`}><input type="radio" className="sr-only" name="mascot" value={m} checked={pose === m} onChange={() => setPose(m)} /><Image src={`/mascot/${m}.webp`} alt={m} width={64} height={64} className="size-16 object-contain" /></label>)}</div></fieldset>
      <div className="sm:col-span-2"><label className="label" htmlFor="img">Own artwork <span className="font-normal text-mute">(optional, replaces the whole banner; about 2400 × 800)</span></label>{b?.imageUrl && <div className="mb-2 flex items-center gap-4"><Image src={b.imageUrl} alt="Current artwork" width={240} height={80} className="rounded" /><label className="flex items-center gap-2"><input type="checkbox" name="removeImage" />Remove</label></div>}<input id="img" name="image" type="file" accept="image/jpeg,image/png,image/webp" className="field" /></div>
      <label className="flex items-center gap-2.5"><input type="checkbox" name="active" defaultChecked={b?.active ?? true} className="size-[1.1rem] accent-blue" />Show on the homepage</label>
    </div>}</ActionForm>
  );
}
