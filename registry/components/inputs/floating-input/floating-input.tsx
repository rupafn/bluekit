import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import "./floating-input.css";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  /** Sits inside the field, and moves up when someone types. */
  label: ReactNode;
  /** A short tip under the field. */
  hint?: ReactNode;
  /** What's wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
};

export function FloatingInput({ label, hint, error, id, placeholder, className = "", ...props }: Props) {
  const auto = useId();
  const field = id ?? auto;
  const note = error || hint;

  return (
    <div className={`bk-floating-input-field ${className}`.trim()}>
      <label className="bk-floating-input" htmlFor={field}>
        <span data-label>{label}</span>
        {/* The CSS needs a placeholder to know when the field is empty. */}
        <input id={field} placeholder={placeholder || " "} aria-invalid={error ? true : undefined} aria-describedby={note ? `${field}-note` : undefined} {...props} />
      </label>
      {note && <p className="bk-floating-input-note" id={`${field}-note`} role={error ? "alert" : undefined}>{note}</p>}
    </div>
  );
}
