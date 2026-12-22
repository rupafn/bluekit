"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import "./popover.css";

type Props = {
  /** The words on the button that opens it. */
  button: ReactNode;
  children: ReactNode;
  /** Which edge of the button it lines up with. */
  align?: "left" | "right";
  className?: string;
};

export function Popover({ button, children, align = "left", className = "" }: Props) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("focusin", away); };
  }, [open]);
  return (
    <div className={`bk-popover-box ${className}`.trim()} ref={box} onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); setOpen(false); opener.current?.focus(); } }}>
      <button ref={opener} type="button" className="bk-popover-button" id={`${id}-button`} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}><span data-label>{button}</span></button>
      <div className="bk-popover" id={id} role="group" aria-labelledby={`${id}-button`} data-align={align} hidden={!open}>{children}</div>
    </div>
  );
}
