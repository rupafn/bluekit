"use client";

import { useId } from "react";

type Entry = Record<string, unknown>;
/** Not for editing here: ids join things together, and pictures need a file. */
const HIDDEN = new Set(["id", "image", "src", "avatar"]);
const title = (key: string) => (key[0].toUpperCase() + key.slice(1)).replace(/([A-Z])/g, (c, _, at) => (at ? ` ${c.toLowerCase()}` : c));
const nameOf = (e: Entry) => String(e.name ?? e.title ?? e.question ?? e.label ?? e.text ?? e.id ?? "");

/** Edits a list of things, such as plans or questions, without showing any code. */
export function Rows({ label, one, list, onChange }: { label: string; one: string; list: Entry[]; onChange: (list: Entry[]) => void }) {
  const set = (i: number, key: string, value: unknown) => onChange(list.map((e, k) => (k === i ? { ...e, [key]: value } : e)));
  return (
    <fieldset className="blk-rows">
      <legend>{label}</legend>
      {list.map((entry, i) => (
        <details key={i}>
          <summary>{nameOf(entry) || `${title(one)} ${i + 1}`}</summary>
          <div>
            {Object.entries(entry).filter(([key]) => !HIDDEN.has(key)).map(([key, value]) => <Field key={key} name={key} value={value} onChange={(v) => set(i, key, v)} />)}
            {list.length > 1 && <button type="button" className="plain" onClick={() => onChange(list.filter((_, k) => k !== i))}>Remove this {one}</button>}
          </div>
        </details>
      ))}
      <button type="button" className="plain" onClick={() => { const last = list.at(-1) ?? {}, id = typeof last.id === "string" ? { id: `${one.replace(/\W+/g, "-")}-${list.length + 1}` } : typeof last.id === "number" ? { id: Math.max(...list.map((e) => Number(e.id))) + 1 } : {}; onChange([...list, { ...last, ...id }]); }}>Add {/^[aeiou]/i.test(one) ? "an" : "a"} {one}</button>
    </fieldset>
  );
}
function Field({ name, value, onChange }: { name: string; value: unknown; onChange: (value: unknown) => void }) {
  const id = useId();
  if (Array.isArray(value)) return value.length && typeof value[0] === "object"
    ? <Rows label={title(name)} one={name.replace(/s$/, "")} list={value as Entry[]} onChange={onChange} />
    : <div className="blk-many" role="group" aria-label={title(name)}><span>{title(name)}</span>{value.map((v, i) => <Simple key={i} label={`${title(name)} ${i + 1}`} hide value={v} onChange={(next) => onChange(value.map((old, k) => (k === i ? next : old)))} />)}</div>;
  if (value && typeof value === "object") return null;
  return <Simple id={id} label={title(name)} value={value} onChange={onChange} />;
}
function Simple({ id, label, hide, value, onChange }: { id?: string; label: string; hide?: boolean; value: unknown; onChange: (value: unknown) => void }) {
  const auto = useId(), field = id ?? auto, name = hide ? { "aria-label": label } : {};
  const input = typeof value === "boolean" ? <input id={field} {...name} type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
    : typeof value === "number" ? <input id={field} {...name} type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />
    : /^#[\da-f]{6}$/i.test(String(value)) ? <input id={field} {...name} type="color" value={String(value)} onChange={(e) => onChange(e.target.value.toUpperCase())} />
    : String(value ?? "").length > 34 ? <textarea id={field} {...name} rows={3} value={String(value)} onChange={(e) => onChange(e.target.value)} />
    : <input id={field} {...name} type="text" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
  return hide ? input : <label htmlFor={field} data-row={typeof value === "boolean" || undefined}><span>{label}</span>{input}</label>;
}
