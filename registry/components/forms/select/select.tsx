import { useId, type ReactNode, type SelectHTMLAttributes } from "react";
import "./select.css";

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label: ReactNode;
  options: { value: string; label: string; disabled?: boolean }[];
  /** Shown first, until someone chooses. */
  placeholder?: string;
  hint?: ReactNode;
  error?: ReactNode;
};

export function Select({ label, options, placeholder, hint, error, id, className = "", ...props }: Props) {
  const auto = useId();
  const field = id ?? auto;
  const note = error || hint;
  const start = placeholder && props.value === undefined && props.defaultValue === undefined ? { defaultValue: "" } : {};
  return (
    <div className={`bk-select-field ${className}`.trim()}>
      <label className="bk-select-label" htmlFor={field} data-label>{label}</label>
      <div className="bk-select-box">
        <select className="bk-select" id={field} aria-invalid={error ? true : undefined} aria-describedby={note ? `${field}-note` : undefined} {...start} {...props}>
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((option) => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
        </select>
      </div>
      {note && <p className="bk-select-note" id={`${field}-note`} role={error ? "alert" : undefined}>{note}</p>}
    </div>
  );
}
