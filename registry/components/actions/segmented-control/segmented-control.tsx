"use client";

import type { ReactNode } from "react";
import "./segmented-control.css";

type Props = {
  /** Read out by screen readers. Not shown. */
  label: string;
  name: string;
  options: { value: string; label: ReactNode }[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
};

export function SegmentedControl({ label, name, options, value, defaultValue = options[0]?.value, onChange, className = "" }: Props) {
  return (
    <div className={`bk-segmented-control ${className}`.trim()} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <label key={option.value}>
          <input type="radio" name={name} value={option.value} {...(value === undefined ? { defaultChecked: option.value === defaultValue } : { checked: option.value === value })} onChange={() => onChange?.(option.value)} />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}
