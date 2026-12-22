"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import "./strip-carousel.css";

type Slide = { src: string; /** Describes the picture for people who can't see it. */ alt: string; title?: ReactNode; text?: ReactNode };
type Props = {
  /** Says what's inside. Read out, not shown. */
  label: string;
  /** Four to eight work best. */
  slides: Slide[];
  /** Which one is open at the start. The first is 0. */
  defaultOpen?: number;
  className?: string;
};

export function StripCarousel({ label, slides, defaultOpen = 0, className = "" }: Props) {
  const [at, setAt] = useState(defaultOpen);
  return (
    <section className={`bk-strip-carousel ${className}`.trim()} aria-label={label} style={{ "--count": slides.length } as CSSProperties}>
      <ul>
        {slides.map((slide, i) => (
          <li key={slide.src} data-open={i === at || undefined}>
            <button type="button" aria-expanded={i === at} onClick={() => setAt(i)} onFocus={() => setAt(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setAt(i)}>
              <img src={slide.src} alt={slide.alt} draggable={false} />
              {(slide.title || slide.text) && <span><strong>{slide.title}</strong>{slide.text && <small>{slide.text}</small>}</span>}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
