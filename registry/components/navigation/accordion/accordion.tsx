import type { ReactNode } from "react";
import "./accordion.css";

type Props = {
  items: { title: ReactNode; content: ReactNode; open?: boolean }[];
  /** Give it a name to keep only one open at a time. */
  name?: string;
  className?: string;
};

export function Accordion({ items, name, className = "" }: Props) {
  return (
    <div className={`bk-accordion ${className}`.trim()}>
      {items.map((item, i) => (
        <details key={i} name={name} open={item.open}>
          <summary>{item.title}</summary>
          <div>{item.content}</div>
        </details>
      ))}
    </div>
  );
}
