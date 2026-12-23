import type { ReactNode } from "react";
import "./stretch-grid.css";

type Item = {
  title: ReactNode;
  text?: ReactNode;
  /** An svg or a short word for the top corner. */
  mark?: ReactNode;
  /** Makes the whole cell a link. */
  href?: string;
};
type Props = {
  /** Three or six work best. Up to nine stretch. */
  items: Item[];
  /** The heading level that fits your page. */
  as?: "h2" | "h3" | "h4";
  className?: string;
};

export function StretchGrid({ items, as: Heading = "h3", className = "" }: Props) {
  return (
    <div className={`bk-stretch-grid ${className}`.trim()}>
      <ul data-rows={items.length > 9 ? "more" : Math.ceil(items.length / 3)}>
        {items.map(({ title, text, mark, href }, i) => (
          <li key={i}>
            {mark && <span className="bk-stretch-grid-mark" aria-hidden="true">{mark}</span>}
            <Heading>{href ? <a href={href}>{title}</a> : title}</Heading>
            {text && <p>{text}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
