"use client";

import { useRef } from "react";
import type { MotionItem } from "@/packages/bluekit/src/types.ts";

export type Control = MotionItem["controls"][number];
/** The pictures a browser can show. */
export const KINDS = ["image/png", "image/jpeg", "image/webp", "image/avif", "image/svg+xml"];

/** One option, with the control that suits it. */
export function Line({ control: c, value, follows, name, onChange, onFile }: { control: Control; value: unknown; /** The colour it has until someone picks one. */ follows?: string; name?: string; onChange: (value: unknown) => void; onFile: (file?: File) => void }) {
  const id = `mo-${c.prop}`, file = useRef<HTMLInputElement>(null);
  if (c.kind === "range") {
    const { min, max, step, unit = "" } = c as Control & { min: number; max: number; step: number; unit?: string }, now = Number(value ?? min);
    return <div className="mo-line"><label htmlFor={id}>{c.label}</label><input id={id} type="range" min={min} max={max} step={step} value={now} onChange={(e) => onChange(Number(e.target.value))} /><output htmlFor={id}>{value === undefined ? "Not set" : `${+now.toFixed(2)}${unit}`}</output></div>;
  }
  if (c.kind === "choice") {
    const { options } = c as Control & { options: string[] };
    return <div className="mo-line"><label htmlFor={id}>{c.label}</label><select id={id} value={String(value ?? options[0])} onChange={(e) => onChange(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select></div>;
  }
  if (c.kind === "switch") return <div className="mo-line"><label htmlFor={id}>{c.label}</label><input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} /></div>;
  if (c.kind === "color") return <div className="mo-line"><label htmlFor={id}>{c.label}</label><input id={id} type="color" value={/^#[\da-f]{6}/i.test(String(value)) ? String(value).slice(0, 7) : (follows ?? "#18181B")} onChange={(e) => onChange(e.target.value)} />{value !== undefined && <output htmlFor={id}>{String(value)}</output>}</div>;
  if (c.kind === "colors") { const list = value as string[]; return <fieldset className="mo-line"><legend>{c.label}</legend>{list.map((v, i) => <input key={i} type="color" aria-label={`${c.label} ${i + 1}`} value={v} onChange={(e) => onChange(list.map((old, k) => (k === i ? e.target.value : old)))} />)}</fieldset>; }
  if (c.kind === "image") return (
    <div className="mo-line mo-file"><label htmlFor={id}>{c.label}</label>
      <button type="button" onClick={() => file.current?.click()}>{name ?? "Use your own"}</button>{value && (name || c.prop !== "src") ? <button type="button" aria-label={`Remove ${c.label.toLowerCase()}`} onClick={() => onChange(undefined)}>Remove</button> : null}
      <input ref={file} id={id} type="file" tabIndex={-1} className="hidden-words" accept={KINDS.join(",")} onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} /></div>
  );
  const list = Array.isArray(value), shown = list ? (value as string[]).join("\n") : String(value ?? "");
  const long = list || shown.length > 26 || shown.includes("\n");
  return <div className="mo-line mo-words"><label htmlFor={id}>{c.label}{list && <small>One on each line</small>}</label>{long || c.prop === "text" ? <textarea id={id} rows={Math.min(5, Math.max(2, shown.split("\n").length + (shown.length > 60 ? 1 : 0)))} value={shown} maxLength={400} onChange={(e) => onChange(list ? e.target.value.split("\n") : e.target.value)} /> : <input id={id} type="text" value={shown} maxLength={200} onChange={(e) => onChange(e.target.value)} />}</div>;
}
