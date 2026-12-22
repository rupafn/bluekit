"use client";

import type { ReactNode } from "react";
import "./radio-group.css";

type Props = {
  label: ReactNode;
  /** The same name for every choice, so only one can be picked. */
  name: string;
  options: { value: string; label: ReactNode; hint?: ReactNode; disabled?: boolean }[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
};

export function RadioGroup({ label, name, options, value, defaultValue, onChange, className = "" }: Props) {
  return (
    <fieldset className={`bk-radio-group ${className}`.trim()}>
      <legend data-label>{label}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio" name={name} value={option.value} disabled={option.disabled}
            {...(value === undefined ? { defaultChecked: option.value === defaultValue } : { checked: option.value === value })}
            onChange={() => onChange?.(option.value)}
          />
          <span>{option.label}{option.hint && <small>{option.hint}</small>}</span>
        </label>
      ))}
    </fieldset>
  );
}
