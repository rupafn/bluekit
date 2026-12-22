"use client";

import { useId, useState, type ReactNode } from "react";
import "./code-field.css";

type Props = {
  label: ReactNode;
  /** How many digits. */
  length?: number;
  /** Runs once every digit is there. */
  onDone?: (code: string) => void;
  onChange?: (code: string) => void;
  name?: string;
  error?: ReactNode;
  className?: string;
};

export function CodeField({ label, length = 6, onDone, onChange, name, error, className = "" }: Props) {
  const id = useId();
  const [code, setCode] = useState("");
  function change(text: string) {
    const next = text.replace(/\D/g, "").slice(0, length);
    setCode(next);
    onChange?.(next);
    if (next.length === length && next !== code) onDone?.(next);
  }
  return (
    <div className={`bk-code-field-field ${className}`.trim()}>
      <label className="bk-code-field-label" htmlFor={id} data-label>{label}</label>
      {/* One real input sits over the boxes, so pasting and phone autofill work. */}
      <div className="bk-code-field" data-error={error ? "" : undefined}>
        <input id={id} name={name} value={code} inputMode="numeric" autoComplete="one-time-code" pattern={`\\d{${length}}`} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-note` : undefined} onChange={(e) => change(e.target.value)} />
        {Array.from({ length }, (_, i) => <span key={i} aria-hidden="true" data-at={i === Math.min(code.length, length - 1) || undefined}>{code[i]}</span>)}
      </div>
      {error && <p className="bk-code-field-note" id={`${id}-note`} role="alert">{error}</p>}
    </div>
  );
}
