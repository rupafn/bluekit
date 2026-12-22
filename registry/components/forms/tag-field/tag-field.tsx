"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./tag-field.css";

type Props = {
  label: ReactNode;
  value?: string[];
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  placeholder?: string;
  hint?: ReactNode;
  /** Adds hidden fields with this name, so a normal form sends the tags. */
  name?: string;
  className?: string;
};

export function TagField({ label, value, defaultValue = [], onChange, placeholder, hint = "Press Enter after each one.", name, className = "" }: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [own, setOwn] = useState(defaultValue);
  const [text, setText] = useState("");
  const [said, setSaid] = useState("");
  const tags = value ?? own;
  const set = (next: string[]) => { setOwn(next); onChange?.(next); };

  function add(raw: string) {
    const fresh = [...new Set(raw.split(",").map((t) => t.trim()).filter((t) => t && !tags.includes(t)))];
    if (fresh.length) { set([...tags, ...fresh]); setSaid(`Added ${fresh.join(", ")}`); }
    setText("");
  }
  function remove(tag: string) {
    set(tags.filter((t) => t !== tag));
    setSaid(`Removed ${tag}`);
    input.current?.focus();
  }
  function keys(event: KeyboardEvent) {
    if ((event.key === "Enter" || event.key === ",") && text.trim()) { event.preventDefault(); add(text); }
    else if (event.key === "Backspace" && !text && tags.length) remove(tags[tags.length - 1]);
  }
  return (
    <div className={`bk-tag-field-field ${className}`.trim()}>
      <label className="bk-tag-field-label" htmlFor={id} data-label>{label}</label>
      <div className="bk-tag-field" onClick={(e) => e.target === e.currentTarget && input.current?.focus()}>
        {tags.map((tag) => <span key={tag}>{tag}<button type="button" aria-label={`Remove ${tag}`} onClick={() => remove(tag)}>×</button></span>)}
        <input ref={input} id={id} value={text} placeholder={tags.length ? undefined : placeholder} aria-describedby={`${id}-note`} onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setText(e.target.value))} onKeyDown={keys} onBlur={() => add(text)} />
        {name && tags.map((tag) => <input key={tag} type="hidden" name={name} value={tag} />)}
      </div>
      <p className="bk-tag-field-note" id={`${id}-note`}>{hint}</p>
      <span className="bk-tag-field-said" role="status">{said}</span>
    </div>
  );
}
