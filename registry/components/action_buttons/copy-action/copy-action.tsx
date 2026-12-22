"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes } from "react";
import "./copy-action.css";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> & {
  /** What goes on the clipboard. */
  text: string;
  doneText?: string;
  failedText?: string;
};

export function CopyAction({ text, doneText = "Copied", failedText = "Couldn't copy", className = "", children, ...props }: Props) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("failed");
    }
    timer.current = setTimeout(() => setState("idle"), 1800);
  }

  return (
    <button type="button" {...props} className={`bk-copy-action ${className}`.trim()} onClick={copy}>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path data-on={state !== "done" || undefined} d="M5.5 5.5h8v8h-8zM10.5 2.5h-8v8" />
        <path data-on={state === "done" || undefined} d="M3 8.5l3.5 3.5L13 4.5" />
      </svg>
      <span data-label aria-live="polite">{state === "done" ? doneText : state === "failed" ? failedText : children}</span>
    </button>
  );
}
