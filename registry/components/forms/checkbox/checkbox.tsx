import type { InputHTMLAttributes, ReactNode } from "react";
import "./checkbox.css";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
  /** A second line under the label. */
  hint?: ReactNode;
};

export function Checkbox({ label, hint, className = "", ...props }: Props) {
  return (
    <label className={`bk-checkbox-row ${className}`.trim()}>
      <input className="bk-checkbox" type="checkbox" {...props} />
      <span>
        <span data-label>{label}</span>
        {hint && <small>{hint}</small>}
      </span>
    </label>
  );
}
