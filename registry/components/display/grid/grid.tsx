import type { ReactNode } from "react";
import "./grid.css";

type Item = {
  title: ReactNode;
  text?: ReactNode;
  /** Anything to show under the words, such as a number or a chart. */
  content?: ReactNode;
  /** A picture that fills the rest of the cell. */
  image?: { src: string; alt: string };
  /** How many columns it takes. Starts as 1. */
  wide?: 1 | 2 | 3 | 4;
  /** How many rows it takes. Starts as 1. */
  tall?: 1 | 2;
  /** Makes the whole cell a link. */
  href?: string;
};
type Props = {
  /** In reading order. The widths in each row should add up to 4. */
  items: Item[];
  /** The heading level that fits your page. */
  as?: "h2" | "h3" | "h4";
  className?: string;
};

export function Grid({ items, as: Heading = "h3", className = "" }: Props) {
  return (
    <div className={`bk-grid ${className}`.trim()}>
      <ul>
        {items.map(({ title, text, content, image, wide = 1, tall = 1, href }, i) => (
          <li key={i} data-wide={wide} data-tall={tall} data-link={href ? "" : undefined}>
            <Heading>{href ? <a href={href}>{title}</a> : title}</Heading>
            {text && <p>{text}</p>}
            {content && <div className="bk-grid-content">{content}</div>}
            {image && <img src={image.src} alt={image.alt} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
