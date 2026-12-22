"use client";

import { useId, useRef, type InputHTMLAttributes, type ReactNode } from "react";
import "./number-field.css";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
  hint?: ReactNode;
};

export function NumberField({ label, hint, id, className = "", ...props }: Props) {
  const auto = useId();
  const field = id ?? auto;
  const input = useRef<HTMLInputElement>(null);
  /** Steps the real field, so onChange, min, max and step all still work. */
  function step(by: 1 | -1) {
    const node = input.current;
    if (!node) return;
    const before = node.value;
    if (by > 0) node.stepUp(); else node.stepDown();
    const after = node.value;
    if (after === before) return;
    node.value = before;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(node, after);
    node.dispatchEvent(new Event("input", { bubbles: true }));
  }
  return (
    <div className={`bk-number-field-field ${className}`.trim()}>
      <label className="bk-number-field-label" htmlFor={field} data-label>{label}</label>
      <div className="bk-number-field">
        <button type="button" tabIndex={-1} aria-label="Less" disabled={props.disabled} onClick={() => step(-1)}>−</button>
        <input ref={input} id={field} type="number" inputMode="decimal" aria-describedby={hint ? `${field}-note` : undefined} {...props} />
        <button type="button" tabIndex={-1} aria-label="More" disabled={props.disabled} onClick={() => step(1)}>+</button>
      </div>
      {hint && <p className="bk-number-field-note" id={`${field}-note`}>{hint}</p>}
    </div>
  );
}
