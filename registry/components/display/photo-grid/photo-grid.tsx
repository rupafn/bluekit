import type { ReactNode } from "react";
import "./photo-grid.css";

type Photo = {
  src: string;
  /** Describes the picture for people who can't see it. */
  alt: string;
  /** A few words on the picture. */
  title?: ReactNode;
  /** Makes the picture a link. */
  href?: string;
};
type Props = {
  /** The first one is large. Any number works, and the sizes always fill the space. */
  photos: Photo[];
  className?: string;
};

export function PhotoGrid({ photos, className = "" }: Props) {
  return (
    <div className={`bk-photo-grid ${className}`.trim()}>
      <ul>
        {photos.map(({ src, alt, title, href }, i) => {
          const inside = <><img src={src} alt={alt} />{title && <span>{title}</span>}</>;
          return <li key={i}>{href ? <a href={href}>{inside}</a> : inside}</li>;
        })}
      </ul>
    </div>
  );
}
