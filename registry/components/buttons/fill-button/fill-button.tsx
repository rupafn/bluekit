import type { ButtonHTMLAttributes } from "react";
import "./fill-button.css";

export function FillButton({ className = "", type = "button", children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={`bk-fill-button ${className}`.trim()} {...props}>
      <span data-label>{children}</span>
    </button>
  );
}
