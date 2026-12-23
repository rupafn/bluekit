import type { ReactNode } from "react";
import "./line-grid.css";

type Item = {
  /** A number or a short word to show large, such as a price or a time. */
  value?: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  /** Makes the whole cell a link. */
  href?: string;
};
type Props = {
  items: Item[];
  /** The most columns to use. It uses fewer when there's less space. */
  columns?: 2 | 3 | 4;
  /** The heading level that fits your page. */
  as?: "h2" | "h3" | "h4";
  className?: string;
};

export function LineGrid({ items, columns = 3, as: Heading = "h3", className = "" }: Props) {
  return (
    <div className={`bk-line-grid ${className}`.trim()}>
      <ul data-columns={columns}>
        {items.map(({ value, title, text, href }, i) => (
          <li key={i} data-link={href ? "" : undefined}>
            <Heading>{href ? <a href={href}>{title}</a> : title}</Heading>
            {value && <strong>{value}</strong>}
            {text && <p>{text}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
