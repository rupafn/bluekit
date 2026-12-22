import type { ButtonHTMLAttributes } from "react";
import "./roll-button.css";

export function RollButton({ className = "", type = "button", children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={`uw-roll-button ${className}`.trim()} {...props}>
      <span data-label data-text={typeof children === "string" ? children : undefined}>{children}</span>
    </button>
  );
}
