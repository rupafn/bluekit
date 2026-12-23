import type { ReactNode } from "react";
import "./icon-grid.css";

type Item = {
  /** An svg, about 20px wide. It only decorates, so it isn't read out. */
  icon?: ReactNode;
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

export function IconGrid({ items, columns = 3, as: Heading = "h3", className = "" }: Props) {
  return (
    <div className={`bk-icon-grid ${className}`.trim()}>
      <ul data-columns={columns}>
        {items.map(({ icon, title, text, href }, i) => (
          <li key={i} data-link={href ? "" : undefined}>
            {icon && <span className="bk-icon-grid-icon" aria-hidden="true">{icon}</span>}
            <Heading>{href ? <a href={href}>{title}</a> : title}</Heading>
            {text && <p>{text}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
