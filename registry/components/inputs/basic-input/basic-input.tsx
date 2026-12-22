import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import "./basic-input.css";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  /** Always needed, so screen readers can name the field. */
  label: ReactNode;
  /** Hides the label from view, but not from screen readers. */
  hideLabel?: boolean;
  /** A short tip under the field. */
  hint?: ReactNode;
  /** What's wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
};

export function BasicInput({ label, hideLabel, hint, error, id, className = "", ...props }: Props) {
  const auto = useId();
  const field = id ?? auto;
  const note = error || hint;

  return (
    <div className={`uw-basic-input-field ${className}`.trim()} data-hide-label={hideLabel || undefined}>
      <label className="uw-basic-input-label" id={`${field}-label`} htmlFor={field} data-label>{label}</label>
      <input className="uw-basic-input" id={field} aria-invalid={error ? true : undefined} aria-describedby={note ? `${field}-note` : undefined} {...props} />
      {note && <p className="uw-basic-input-note" id={`${field}-note`} role={error ? "alert" : undefined}>{note}</p>}
    </div>
  );
}
