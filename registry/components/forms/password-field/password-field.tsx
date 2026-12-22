"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import "./password-field.css";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  showText?: string;
  hideText?: string;
};

export function PasswordField({ label, hint, error, showText = "Show", hideText = "Hide", id, autoComplete = "current-password", className = "", ...props }: Props) {
  const auto = useId();
  const field = id ?? auto;
  const [shown, setShown] = useState(false);
  const note = error || hint;
  return (
    <div className={`bk-password-field-field ${className}`.trim()}>
      <label className="bk-password-field-label" htmlFor={field} data-label>{label}</label>
      <div className="bk-password-field" data-error={error ? "" : undefined}>
        <input id={field} type={shown ? "text" : "password"} autoComplete={autoComplete} autoCapitalize="off" spellCheck={false} aria-invalid={error ? true : undefined} aria-describedby={note ? `${field}-note` : undefined} {...props} />
        <button type="button" aria-controls={field} aria-pressed={shown} aria-label="Show password" onClick={() => setShown(!shown)}>{shown ? hideText : showText}</button>
      </div>
      {note && <p className="bk-password-field-note" id={`${field}-note`} role={error ? "alert" : undefined}>{note}</p>}
    </div>
  );
}
