"use client";

import { Children, useRef, useState, type ReactNode } from "react";
import "./dots-carousel.css";

type Props = {
  /** Says what's inside. Read out, not shown. */
  label: string;
  /** Each child is one slide. */
  children: ReactNode;
  className?: string;
};

export function DotsCarousel({ label, children, className = "" }: Props) {
  const slides = Children.toArray(children);
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const go = (to: number) => {
    const node = track.current;
    node?.scrollTo({ left: (node.children[to] as HTMLElement).offsetLeft - node.offsetLeft, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <section className={`bk-dots-carousel ${className}`.trim()} aria-roledescription="carousel" aria-label={label}>
      <ul ref={track} tabIndex={0} aria-label={`${label}, slides`} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {slides.map((slide, i) => <li key={i} aria-label={`${i + 1} of ${slides.length}`} inert={i !== at}>{slide}</li>)}
      </ul>
      <div>
        {slides.map((_, i) => <button key={i} type="button" aria-label={`Slide ${i + 1} of ${slides.length}`} aria-current={i === at || undefined} onClick={() => go(i)}><i /></button>)}
      </div>
    </section>
  );
}
