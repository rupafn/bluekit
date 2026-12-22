"use client";

import type { ReactNode } from "react";
import "./rating.css";

type Props = {
  label: ReactNode;
  name: string;
  /** How many stars. */
  max?: number;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  className?: string;
};

export function Rating({ label, name, max = 5, value, defaultValue, onChange, className = "" }: Props) {
  return (
    <fieldset className={`bk-rating-field ${className}`.trim()}>
      <legend data-label>{label}</legend>
      <div className="bk-rating">
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
          <label key={n}>
            <input type="radio" name={name} value={n} aria-label={`${n} out of ${max}`} {...(value === undefined ? { defaultChecked: n === defaultValue } : { checked: n === value })} onChange={() => onChange?.(n)} />
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.5 1.2 6.4L12 17.3l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" /></svg>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
