import type { ReactNode } from "react";
import "./card.css";

type Props = {
  title: ReactNode;
  children?: ReactNode;
  /** A picture for the top. */
  image?: { src: string; alt: string };
  /** Buttons or links for the bottom. */
  footer?: ReactNode;
  /** Makes the whole card a link. Leave out footer buttons if you use this. */
  href?: string;
  /** The heading level that fits your page. */
  as?: "h2" | "h3" | "h4";
  className?: string;
};

export function Card({ title, children, image, footer, href, as: Heading = "h3", className = "" }: Props) {
  return (
    <article className={`bk-card ${className}`.trim()} data-link={href ? "" : undefined}>
      {image && <img src={image.src} alt={image.alt} />}
      <div className="bk-card-body">
        <Heading>{href ? <a href={href} data-label>{title}</a> : <span data-label>{title}</span>}</Heading>
        {children && <div className="bk-card-text">{children}</div>}
        {footer && <div className="bk-card-foot">{footer}</div>}
      </div>
    </article>
  );
}
