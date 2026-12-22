"use client";

import type { HTMLAttributes, ReactNode } from "react";
import "./toast-alert.css";

const icons = {
  info: "M10 9v5M10 6.2v.1",
  success: "M6.5 10.3l2.4 2.4 4.6-5",
  warning: "M10 6v5M10 13.8v.1",
  error: "M7.4 7.4l5.2 5.2M12.6 7.4l-5.2 5.2",
};

type Props = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  title: ReactNode;
  tone?: keyof typeof icons;
  /** A link or button after the text. */
  action?: ReactNode;
  /** Shows a close button. */
  onDismiss?: () => void;
  /** Closes by itself after this many milliseconds. Pauses while pointed at or focused. */
  duration?: number;
};

export function ToastAlert({ title, tone = "info", action, onDismiss, duration, className = "", children, ...props }: Props) {
  return (
    <div role={tone === "error" || tone === "warning" ? "alert" : "status"} {...props} className={`uw-toast-alert ${className}`.trim()} data-tone={tone}>
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="10" cy="10" r="8.2" />
        <path d={icons[tone]} />
      </svg>
      <div className="uw-alert-words">
        <span className="uw-alert-title" data-label>{title}</span>
        {children && <span data-body>{children}</span>}
      </div>
      {action}
      {onDismiss && (
        <button type="button" className="uw-alert-close" aria-label="Close" onClick={onDismiss}>
          <svg viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M2.5 2.5l9 9M11.5 2.5l-9 9" /></svg>
        </button>
      )}
      {duration && onDismiss && <i className="uw-alert-time" style={{ animationDuration: `${duration}ms` }} onAnimationEnd={onDismiss} aria-hidden="true" />}
    </div>
  );
}
