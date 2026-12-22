"use client";

import { useId, useState, type CSSProperties, type InputHTMLAttributes, type ReactNode } from "react";
import "./slider.css";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "min" | "max"> & {
  label: ReactNode;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  onChange?: (value: number) => void;
  /** Turns the number into words, such as 48 into $48. */
  format?: (value: number) => string;
};

export function Slider({ label, value, defaultValue, min = 0, max = 100, onChange, format = String, id, className = "", ...props }: Props) {
  const auto = useId();
  const field = id ?? auto;
  const [own, setOwn] = useState(defaultValue ?? min);
  const now = value ?? own;
  return (
    <div className={`bk-slider-field ${className}`.trim()}>
      <div className="bk-slider-top"><label htmlFor={field} data-label>{label}</label><output htmlFor={field}>{format(now)}</output></div>
      <input
        className="bk-slider" id={field} type="range" min={min} max={max} value={now} aria-valuetext={format(now)}
        style={{ "--part": (now - min) / (max - min || 1) } as CSSProperties}
        onChange={(e) => { setOwn(e.target.valueAsNumber); onChange?.(e.target.valueAsNumber); }} {...props}
      />
    </div>
  );
}
