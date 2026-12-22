import type { ButtonHTMLAttributes } from "react";
import "./soft-button.css";

export function SoftButton({ className = "", type = "button", children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={`uw-soft-button ${className}`.trim()} {...props}>
      <span data-label>{children}</span>
    </button>
  );
}
