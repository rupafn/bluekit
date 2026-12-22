import type { ReactNode } from "react";
import "./timeline.css";

type Props = {
  items: { title: ReactNode; time?: ReactNode; text?: ReactNode; /** Fills in the dot. */ done?: boolean }[];
  className?: string;
};

export function Timeline({ items, className = "" }: Props) {
  return (
    <ol className={`bk-timeline ${className}`.trim()}>
      {items.map((item, i) => (
        <li key={i} data-done={item.done || undefined}>
          <strong>{item.title}</strong>
          {item.time && <span>{item.time}</span>}
          {item.text && <p>{item.text}</p>}
        </li>
      ))}
    </ol>
  );
}
