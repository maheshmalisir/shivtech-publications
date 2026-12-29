"use client";
import { useActionState, useId, useState } from "react";
import type { FormState } from "@/lib/validate";

type P = Omit<React.InputHTMLAttributes<HTMLInputElement>, "form"> & { label: string; name: string; state?: FormState; hint?: string; options?: string[] | [string, string][]; rows?: number };
export function Field({ label, name, state, hint, options, rows, defaultValue, className = "", ...rest }: P) {
  const id = useId();
  const err = state?.errors?.[name];
  const val = state?.values?.[name] ?? defaultValue ?? "";
  const common = { id, name, className: "field", "aria-invalid": err ? true : undefined, "aria-describedby": err || hint ? `${id}-d` : undefined, required: rest.required };
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}{!rest.required && !rest.disabled && <span className="font-normal text-mute"> (optional)</span>}</label>
      {options ? <select {...common} defaultValue={val as string} key={String(val)}>{options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{t}</option>; })}</select>
        : rows ? <textarea {...common} rows={rows} defaultValue={val as string} maxLength={rest.maxLength} placeholder={rest.placeholder} />
        : <input {...rest} {...common} defaultValue={val as string} />}
      {(err || hint) && <p id={`${id}-d`} className={`mt-1 text-[0.95rem] ${err ? "font-semibold text-[#a82812]" : "text-mute"}`}>{err ?? hint}</p>}
    </div>
  );
}

export type Action = (prev: FormState, form: FormData) => Promise<FormState>;
/** Form with inline errors. `children` receives the latest state. */
export function ActionForm({ action, submit, busy = "Please wait…", children, className = "space-y-4", buttonClass = "btn", done }: {
  action: Action; submit: string; busy?: string; children: (s: FormState) => React.ReactNode; className?: string; buttonClass?: string; done?: React.ReactNode;
}) {
  const [state, run, pending] = useActionState(action, {});
  const [tooBig, setTooBig] = useState(false);
  if (state.ok && done) return <div role="status">{done}</div>;
  return (
    <form action={run} className={className} noValidate onSubmit={(e) => {
      const size = [...new FormData(e.currentTarget).values()].reduce((n, v) => n + (v instanceof File ? v.size : 0), 0);
      setTooBig(size > 11e6); if (size > 11e6) e.preventDefault();
    }}>
      {tooBig && <p role="alert" className="note-bad">These files are over 11 MB together. Upload smaller files, or add them a few at a time.</p>}
      {state.message && <p role={state.ok ? "status" : "alert"} className={state.ok ? "note-good" : "note-bad"}>{state.message}</p>}
      {children(state)}
      <button className={buttonClass} disabled={pending}>{pending ? busy : submit}</button>
    </form>
  );
}
/** Asks before a step that is hard to undo. */
export function ConfirmButton({ children, ask, className = "btn btn-sm btn-danger" }: { children: React.ReactNode; ask: string; className?: string }) {
  return <button className={className} onClick={(e) => { if (!confirm(ask)) e.preventDefault(); }}>{children}</button>;
}
