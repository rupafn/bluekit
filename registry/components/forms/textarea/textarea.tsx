import { useId, type ReactNode, type TextareaHTMLAttributes } from "react";
import "./textarea.css";

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: ReactNode;
  hint?: ReactNode;
  /** What's wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
};

export function Textarea({ label, hint, error, id, rows = 3, className = "", ...props }: Props) {
  const auto = useId();
  const field = id ?? auto;
  const note = error || hint;
  return (
    <div className={`bk-textarea-field ${className}`.trim()}>
      <label className="bk-textarea-label" htmlFor={field} data-label>{label}</label>
      <textarea className="bk-textarea" id={field} rows={rows} aria-invalid={error ? true : undefined} aria-describedby={note ? `${field}-note` : undefined} {...props} />
      {note && <p className="bk-textarea-note" id={`${field}-note`} role={error ? "alert" : undefined}>{note}</p>}
    </div>
  );
}
