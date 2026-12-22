"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes } from "react";
import "./confirm-action.css";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> & {
  /** Runs on the second click. */
  onAction: () => void;
  confirmText?: string;
};

export function ConfirmAction({ onAction, confirmText = "Yes, I'm sure", className = "", children, ...props }: Props) {
  const [asking, setAsking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function click() {
    clearTimeout(timer.current);
    if (asking) onAction();
    else timer.current = setTimeout(() => setAsking(false), 4000);
    setAsking(!asking);
  }

  return (
    <button type="button" {...props} className={`bk-confirm-action ${className}`.trim()} data-asking={asking || undefined}
      onClick={click} onBlur={() => setAsking(false)} onKeyDown={(e) => e.key === "Escape" && setAsking(false)}>
      <span className="bk-words" aria-live="polite">
        <span data-label data-on={!asking || undefined}>{children}</span>
        <span data-on={asking || undefined}>{confirmText}</span>
      </span>
    </button>
  );
}
