import type { ButtonHTMLAttributes } from "react";
import "./key-button.css";

export function KeyButton({ className = "", type = "button", children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={`uw-key-button ${className}`.trim()} {...props}>
      <span data-label>{children}</span>
    </button>
  );
}
