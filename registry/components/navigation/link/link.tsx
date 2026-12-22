import type { AnchorHTMLAttributes } from "react";
import "./link.css";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** Opens in a new tab, and says so to screen readers. */
  newTab?: boolean;
};

export function Link({ newTab, className = "", children, ...props }: Props) {
  return (
    <a {...(newTab && { target: "_blank", rel: "noopener noreferrer" })} {...props} className={`bk-link ${className}`.trim()}>
      <span data-label>{children}</span>
      {newTab && <svg viewBox="0 0 12 12" role="img" aria-label="(opens in a new tab)"><path d="M4 2H2v8h8V8M6.5 1.5h4v4M10 2L5.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>}
    </a>
  );
}
