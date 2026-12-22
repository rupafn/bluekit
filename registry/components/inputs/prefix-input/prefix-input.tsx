import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import "./prefix-input.css";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  /** Always needed, so screen readers can name the field. */
  label: ReactNode;
  /** Hides the label from view, but not from screen readers. */
  hideLabel?: boolean;
  /** A short tip under the field. */
  hint?: ReactNode;
  /** What's wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
  /** Fixed text before what people type, such as https:// */
  before?: ReactNode;
  /** Fixed text after it, such as kg. */
  after?: ReactNode;
};

export function PrefixInput({ label, hideLabel, hint, error, before, after, id, className = "", ...props }: Props) {
  const auto = useId();
  const field = id ?? auto;
  const note = error || hint;

  return (
    <div className={`bk-prefix-input-field ${className}`.trim()} data-hide-label={hideLabel || undefined}>
      <label className="bk-prefix-input-label" id={`${field}-label`} htmlFor={field} data-label>{label}</label>
      <label className="bk-prefix-input" htmlFor={field}>
        {before && <span id={`${field}-before`}>{before}</span>}
        <input id={field} aria-labelledby={[`${field}-label`, before && `${field}-before`, after && `${field}-after`].filter(Boolean).join(" ")} aria-invalid={error ? true : undefined} aria-describedby={note ? `${field}-note` : undefined} {...props} />
        {after && <span id={`${field}-after`}>{after}</span>}
      </label>
      {note && <p className="bk-prefix-input-note" id={`${field}-note`} role={error ? "alert" : undefined}>{note}</p>}
    </div>
  );
}
