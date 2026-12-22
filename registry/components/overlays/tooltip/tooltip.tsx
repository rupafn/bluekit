"use client";

import { cloneElement, useId, useState, type ReactElement, type ReactNode } from "react";
import "./tooltip.css";

type Props = {
  /** A few words. Don't put anything here people can't do without. */
  text: ReactNode;
  /** One button, link or field. */
  children: ReactElement<{ "aria-describedby"?: string }>;
  side?: "top" | "bottom";
  className?: string;
};

export function Tooltip({ text, children, side = "top", className = "" }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span className={`bk-tooltip-box ${className}`.trim()} onPointerEnter={(e) => e.pointerType !== "touch" && setOpen(true)} onPointerLeave={() => setOpen(false)} onFocus={(e) => e.target.matches(":focus-visible") && setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      {cloneElement(children, { "aria-describedby": id })}
      <span className="bk-tooltip" id={id} role="tooltip" data-side={side} data-open={open || undefined} data-label>{text}</span>
    </span>
  );
}
