import type { ReactNode } from "react";
import "./art-grid.css";

type Item = {
  title: ReactNode;
  text?: ReactNode;
  /** What shows in the coloured part: a picture, or a small piece of your app. */
  art: ReactNode;
  /** The colour behind the art. Leave out to take turns. */
  tone?: "blue" | "lilac" | "green" | "pink";
  /** Makes the whole cell a link. */
  href?: string;
};
type Props = {
  items: Item[];
  /** The heading level that fits your page. */
  as?: "h2" | "h3" | "h4";
  className?: string;
};
const TONES = ["blue", "lilac", "green", "pink"] as const;

export function ArtGrid({ items, as: Heading = "h3", className = "" }: Props) {
  return (
    <div className={`bk-art-grid ${className}`.trim()}>
      <ul>
        {items.map(({ title, text, art, tone, href }, i) => (
          <li key={i} data-tone={tone ?? TONES[i % TONES.length]} data-link={href ? "" : undefined}>
            <div className="bk-art-grid-art">{art}</div>
            <div className="bk-art-grid-words">
              <Heading>{href ? <a href={href}>{title}</a> : title}</Heading>
              {text && <p>{text}</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
