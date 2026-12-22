import type { ButtonHTMLAttributes } from "react";
import "./bare-button.css";

export function BareButton({ className = "", type = "button", children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={`uw-bare-button ${className}`.trim()} {...props}>
      <span data-label>{children}</span>
    </button>
  );
}
