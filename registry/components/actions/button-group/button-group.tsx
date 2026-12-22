import type { HTMLAttributes } from "react";
import "./button-group.css";

type Props = HTMLAttributes<HTMLDivElement> & {
  /** Says what the buttons are for. Read out, not shown. */
  label: string;
};

/** Joins the buttons you put inside it. Use normal <button> elements. */
export function ButtonGroup({ label, className = "", ...props }: Props) {
  return <div role="group" aria-label={label} className={`bk-button-group ${className}`.trim()} {...props} />;
}
