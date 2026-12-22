"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes } from "react";
import "./status-action.css";

type State = "idle" | "working" | "done" | "failed";
type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> & {
  /** Runs on click. The button waits for it, and shows if it fails. */
  onAction: () => void | Promise<unknown>;
  workingText?: string;
  doneText?: string;
  failedText?: string;
};

export function StatusAction({ onAction, workingText = "Saving", doneText = "Saved", failedText = "Try again", className = "", children, ...props }: Props) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function run() {
    if (state === "working") return;
    clearTimeout(timer.current);
    setState("working");
    try {
      await onAction();
      setState("done");
      timer.current = setTimeout(() => setState("idle"), 2000);
    } catch {
      setState("failed");
    }
  }

  return (
    <button type="button" {...props} className={`bk-status-action ${className}`.trim()} data-state={state} aria-disabled={state === "working" || undefined} onClick={run}>
      <span className="bk-words" aria-live="polite">
        <span data-label data-on={state === "idle" || undefined}>{children}</span>
        <span data-on={state === "working" || undefined}><i className="bk-spin" aria-hidden="true" />{workingText}</span>
        <span data-on={state === "done" || undefined}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8.5l3.5 3.5L13 4.5" /></svg>
          {doneText}
        </span>
        <span data-on={state === "failed" || undefined}>{failedText}</span>
      </span>
    </button>
  );
}
