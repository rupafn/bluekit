import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import "./date-field.css";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Asks for a time as well. */
  withTime?: boolean;
};

export function DateField({ label, hint, error, withTime, id, className = "", ...props }: Props) {
  const auto = useId();
  const field = id ?? auto;
  const note = error || hint;
  return (
    <div className={`bk-date-field-field ${className}`.trim()}>
      <label className="bk-date-field-label" htmlFor={field} data-label>{label}</label>
      <input className="bk-date-field" id={field} type={withTime ? "datetime-local" : "date"} aria-invalid={error ? true : undefined} aria-describedby={note ? `${field}-note` : undefined} {...props} />
      {note && <p className="bk-date-field-note" id={`${field}-note`} role={error ? "alert" : undefined}>{note}</p>}
    </div>
  );
}
