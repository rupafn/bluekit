"use client";

import { useState, type ButtonHTMLAttributes } from "react";
import "./toggle-button.css";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "onClick"> & {
  on?: boolean;
  defaultOn?: boolean;
  onChange?: (on: boolean) => void;
};

export function ToggleButton({ on, defaultOn = false, onChange, className = "", children, ...props }: Props) {
  const [own, setOwn] = useState(defaultOn);
  const now = on ?? own;
  return (
    <button type="button" {...props} className={`bk-toggle-button ${className}`.trim()} aria-pressed={now} onClick={() => { setOwn(!now); onChange?.(!now); }}>
      <span data-label>{children}</span>
    </button>
  );
}
