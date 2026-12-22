import type { HTMLAttributes } from "react";
import "./badge.css";

type Props = HTMLAttributes<HTMLSpanElement> & { tone?: "plain" | "success" | "warning" | "error" };

export function Badge({ tone = "plain", className = "", children, ...props }: Props) {
  return <span {...props} className={`bk-badge ${className}`.trim()} data-tone={tone}><span data-label>{children}</span></span>;
}
