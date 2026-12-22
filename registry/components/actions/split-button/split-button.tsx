"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./split-button.css";

type Props = {
  children: ReactNode;
  /** The main action. */
  onClick?: () => void;
  /** Less common actions, behind the arrow. */
  options: { label: string; onChoose: () => void }[];
  moreLabel?: string;
  className?: string;
};

export function SplitButton({ children, onClick, options, moreLabel = "More options", className = "" }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const arrow = useRef<HTMLButtonElement>(null);
  const buttons = () => [...(list.current?.querySelectorAll("button") ?? [])];

  useEffect(() => {
    if (!open) return;
    buttons()[0]?.focus();
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const close = () => { setOpen(false); arrow.current?.focus(); };
  function keys(event: KeyboardEvent) {
    const all = buttons(), at = all.indexOf(document.activeElement as HTMLButtonElement);
    const moves: Record<string, number> = { ArrowDown: (at + 1) % all.length, ArrowUp: (at - 1 + all.length) % all.length, Home: 0, End: all.length - 1 };
    if (event.key in moves) { event.preventDefault(); all[moves[event.key]].focus(); }
    else if (event.key === "Escape") { event.stopPropagation(); close(); }
    else if (event.key === "Tab") setOpen(false);
  }
  return (
    <div className={`bk-split-button-box ${className}`.trim()} ref={box}>
      <div className="bk-split-button">
        <button type="button" onClick={onClick}><span data-label>{children}</span></button>
        <button type="button" ref={arrow} aria-label={moreLabel} aria-haspopup="menu" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}><i aria-hidden="true" /></button>
      </div>
      <div className="bk-split-button-list" id={id} role="menu" aria-label={moreLabel} hidden={!open} ref={list} onKeyDown={keys}>
        {options.map((option) => <button key={option.label} type="button" role="menuitem" tabIndex={-1} onClick={() => { close(); option.onChoose(); }}>{option.label}</button>)}
      </div>
    </div>
  );
}
