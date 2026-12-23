import type { ReactNode } from "react";
import { block, type BlockProps } from "../../block-kit";
import "./hero-section.css";

type Action = { text: string; href: string };
type Props = BlockProps & {
  /** The product itself: a picture, a video or a live part of it. */
  children: ReactNode;
  /** What it does, in a few words. */
  title: string;
  /** Who it's for and how it works, in a sentence or two. */
  about: ReactNode;
  /** The one thing you'd like people to do. */
  action: Action;
  /** A quieter way on, for people who aren't sure yet. */
  second?: Action;
  /** A fact that answers a doubt, such as the price or how long it takes. */
  note?: ReactNode;
  /** Says what the picture shows. */
  caption?: ReactNode;
  /** The product beside the words, or below them. */
  layout?: "beside" | "below";
};

export function HeroSection({ children, title, about, action, second, note, caption, layout = "beside", ...look }: Props) {
  return (
    <section {...block("hero-section", look)} data-layout={layout}>
      <div className="bk-hero-section-in">
        <div className="bk-hero-section-words">
          <h1>{title}</h1>
          <div>
            <p>{about}</p>
            <div className="bk-hero-section-do"><a className="bk-hero-section-go" href={action.href}>{action.text}</a>{second && <a href={second.href}>{second.text}</a>}</div>
            {note && <p className="bk-hero-section-note">{note}</p>}
          </div>
        </div>
        <figure><div>{children}</div>{caption && <figcaption>{caption}</figcaption>}</figure>
      </div>
    </section>
  );
}
