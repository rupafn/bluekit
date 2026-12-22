import { useId, type ReactNode } from "react";
import "./progress.css";

type Props = {
  label: ReactNode;
  /** Leave it out when you don't know how long it will take. */
  value?: number;
  max?: number;
  /** Shown on the right. Starts as a percentage. */
  valueText?: string;
  className?: string;
};

export function Progress({ label, value, max = 100, valueText, className = "" }: Props) {
  const id = useId();
  const text = valueText ?? (value === undefined ? "" : `${Math.round((value / max) * 100)}%`);
  return (
    <div className={`bk-progress-field ${className}`.trim()}>
      <div className="bk-progress-top"><label htmlFor={id} data-label>{label}</label>{text && <span>{text}</span>}</div>
      <progress className="bk-progress" id={id} max={max} {...(value !== undefined && { value })} aria-valuetext={text || undefined} />
    </div>
  );
}
