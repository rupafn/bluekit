import type { ReactNode } from "react";
import "./list.css";

type Props = {
  items: {
    title: ReactNode;
    text?: ReactNode;
    /** A picture or icon on the left. */
    before?: ReactNode;
    /** A price, badge or button on the right. */
    after?: ReactNode;
    href?: string;
  }[];
  className?: string;
};

export function List({ items, className = "" }: Props) {
  return (
    <ul className={`bk-list ${className}`.trim()}>
      {items.map((item, i) => (
        <li key={i} data-link={item.href ? "" : undefined}>
          {item.before}
          <div>{item.href ? <a href={item.href}>{item.title}</a> : <strong>{item.title}</strong>}{item.text && <p>{item.text}</p>}</div>
          {item.after && <span className="bk-list-after">{item.after}</span>}
        </li>
      ))}
    </ul>
  );
}
