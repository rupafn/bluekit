"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties } from "react";
import "./hold-action.css";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> & {
  /** Runs once the button has been held for the full time. */
  onAction: () => void;
  holdMs?: number;
  doneText?: string;
  /** Shown to people whose device can only click, such as with a screen reader. */
  againText?: string;
};

export function HoldAction({ onAction, holdMs = 1200, doneText = "Done", againText = "Press again to confirm", className = "", style, children, ...props }: Props) {
  const [holding, setHolding] = useState(false);
  const [note, setNote] = useState<"" | "done" | "again">("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const held = useRef(false);
  useEffect(() => () => clearTimeout(timer.current), []);

  function finish() {
    setHolding(false);
    setNote("done");
    onAction();
    timer.current = setTimeout(() => setNote(""), 2000);
  }
  function start() {
    if (holding || note === "done") return;
    held.current = true;
    clearTimeout(timer.current);
    setNote("");
    setHolding(true);
    timer.current = setTimeout(finish, holdMs);
  }
  function stop() {
    if (!holding) return;
    clearTimeout(timer.current);
    setHolding(false);
  }
  /** A click with no press before it comes from assistive tech, so ask twice. */
  function click() {
    if (held.current) { held.current = false; return; }
    clearTimeout(timer.current);
    if (note === "again") return finish();
    setNote("again");
    timer.current = setTimeout(() => setNote(""), 5000);
  }
  const isPress = (key: string) => key === " " || key === "Enter";

  return (
    <button
      type="button"
      {...props}
      className={`bk-hold-action ${className}`.trim()}
      style={{ ...style, "--hold": `${holdMs}ms` } as CSSProperties}
      data-holding={holding || undefined}
      onPointerDown={(e) => e.button === 0 && start()}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => holding && e.preventDefault()}
      onKeyDown={(e) => { if (isPress(e.key)) { e.preventDefault(); if (!e.repeat) start(); } }}
      onKeyUp={(e) => { if (isPress(e.key)) { e.preventDefault(); held.current = false; stop(); } }}
      onBlur={stop}
      onClick={click}
    >
      <span data-label aria-live="polite">{note === "done" ? doneText : note === "again" ? againText : children}</span>
    </button>
  );
}
