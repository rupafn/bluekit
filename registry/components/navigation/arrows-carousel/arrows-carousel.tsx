"use client";

import { Children, useRef, useState, type ReactNode } from "react";
import "./arrows-carousel.css";

type Props = {
  /** Says what's inside. Read out, not shown. */
  label: string;
  /** Each child is one slide. */
  children: ReactNode;
  className?: string;
};

export function ArrowsCarousel({ label, children, className = "" }: Props) {
  const slides = Children.toArray(children);
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const go = (to: number) => {
    const node = track.current;
    node?.scrollTo({ left: (node.children[to] as HTMLElement).offsetLeft - node.offsetLeft, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <section className={`bk-arrows-carousel ${className}`.trim()} aria-roledescription="carousel" aria-label={label}>
      <ul ref={track} tabIndex={0} aria-label={`${label}, slides`} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {slides.map((slide, i) => <li key={i} aria-label={`${i + 1} of ${slides.length}`} inert={i !== at}>{slide}</li>)}
      </ul>
      <button type="button" aria-label="Back" aria-disabled={at === 0} onClick={() => at > 0 && go(at - 1)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.2 4.6 6.8 10l5.4 5.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <button type="button" aria-label="Next" aria-disabled={at === slides.length - 1} onClick={() => at < slides.length - 1 && go(at + 1)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.8 4.6 13.2 10l-5.4 5.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <span aria-live="polite">{at + 1} of {slides.length}</span>
    </section>
  );
}
