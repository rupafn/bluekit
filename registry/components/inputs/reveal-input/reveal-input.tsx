import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import "./reveal-input.css";

const search = (
  <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="7.8" cy="7.8" r="5.3" /><path d="M11.8 11.8l4 4" /></svg>
);

type Props = InputHTMLAttributes<HTMLInputElement> & {
  /** Always needed, so screen readers can name the field. */
  label: ReactNode;
  /** Hides the label from view, but not from screen readers. */
  hideLabel?: boolean;
  /** A short tip under the field. */
  hint?: ReactNode;
  /** What's wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
  /** Starts as a magnifying glass. */
  icon?: ReactNode;
};

export function RevealInput({ label, hideLabel, hint, error, icon = search, id, className = "", ...props }: Props) {
  const auto = useId();
  const field = id ?? auto;
  const note = error || hint;

  return (
    <div className={`bk-reveal-input-field ${className}`.trim()} data-hide-label={hideLabel || undefined}>
      <label className="bk-reveal-input-label" id={`${field}-label`} htmlFor={field} data-label>{label}</label>
      <label className="bk-reveal-input" htmlFor={field}>
        <span className="bk-reveal-input-icon" aria-hidden="true">{icon}</span>
        <input id={field} aria-labelledby={`${field}-label`} aria-invalid={error ? true : undefined} aria-describedby={note ? `${field}-note` : undefined} {...props} />
      </label>
      {note && <p className="bk-reveal-input-note" id={`${field}-note`} role={error ? "alert" : undefined}>{note}</p>}
    </div>
  );
}
