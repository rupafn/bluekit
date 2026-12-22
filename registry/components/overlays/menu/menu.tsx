"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./menu.css";

type Props = {
  /** The words on the button that opens it. */
  button: ReactNode;
  /** Set danger for things like Delete. */
  items: { label: string; onChoose: () => void; danger?: boolean; disabled?: boolean }[];
  align?: "left" | "right";
  className?: string;
};

export function Menu({ button, items, align = "left", className = "" }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const start = useRef<"first" | "last">("first");
  const choices = () => [...(box.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? [])];

  useEffect(() => {
    if (!open) return;
    choices().at(start.current === "first" ? 0 : -1)?.focus();
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const show = (from: "first" | "last") => { start.current = from; setOpen(true); };
  const close = () => { setOpen(false); opener.current?.focus(); };
  function keys(event: KeyboardEvent) {
    const all = choices(), at = all.indexOf(document.activeElement as HTMLButtonElement);
    const moves: Record<string, number> = { ArrowDown: (at + 1) % all.length, ArrowUp: (at - 1 + all.length) % all.length, Home: 0, End: all.length - 1 };
    if (event.key in moves) { event.preventDefault(); all[moves[event.key]]?.focus(); }
    else if (event.key === "Escape") { event.stopPropagation(); close(); }
    else if (event.key === "Tab") setOpen(false);
    else if (/^\S$/.test(event.key)) [...all.slice(at + 1), ...all.slice(0, at + 1)].find((node) => node.textContent?.toLowerCase().startsWith(event.key.toLowerCase()))?.focus();
  }
  return (
    <div className={`bk-menu-box ${className}`.trim()} ref={box}>
      <button
        ref={opener} type="button" className="bk-menu-button" id={`${id}-button`} aria-haspopup="menu" aria-expanded={open} aria-controls={id} onClick={() => (open ? setOpen(false) : show("first"))}
        onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(e.key === "ArrowDown" ? "first" : "last"); } }}
      ><span data-label>{button}</span></button>
      <div className="bk-menu" id={id} role="menu" aria-labelledby={`${id}-button`} data-align={align} hidden={!open} onKeyDown={keys}>
        {items.map((item) => <button key={item.label} type="button" role="menuitem" tabIndex={-1} disabled={item.disabled} data-danger={item.danger || undefined} onClick={() => { close(); item.onChoose(); }}>{item.label}</button>)}
      </div>
    </div>
  );
}
