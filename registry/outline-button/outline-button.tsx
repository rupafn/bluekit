import type { ButtonHTMLAttributes } from "react";
import "./outline-button.css";

export function OutlineButton({ className = "", type = "button", children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={`uw-outline-button ${className}`.trim()} {...props}>
      <span data-label>{children}</span>
    </button>
  );
}
