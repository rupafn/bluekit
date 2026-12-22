import type { ButtonHTMLAttributes } from "react";
import "./solid-button.css";

export function SolidButton({ className = "", type = "button", children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={`bk-solid-button ${className}`.trim()} {...props}>
      <span data-label>{children}</span>
    </button>
  );
}
