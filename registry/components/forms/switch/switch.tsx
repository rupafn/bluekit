import type { InputHTMLAttributes, ReactNode } from "react";
import "./switch.css";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
  hint?: ReactNode;
};

export function Switch({ label, hint, className = "", ...props }: Props) {
  return (
    <label className={`bk-switch-row ${className}`.trim()}>
      <span>
        <span data-label>{label}</span>
        {hint && <small>{hint}</small>}
      </span>
      <input className="bk-switch" type="checkbox" role="switch" {...props} />
    </label>
  );
}
