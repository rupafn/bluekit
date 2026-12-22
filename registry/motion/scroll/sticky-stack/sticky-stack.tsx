"use client";

import { Children, useRef, type CSSProperties, type ReactNode } from "react";
import { clamp, useActive, useScroll, useStill, type MotionProps } from "../../motion-kit";
import "./sticky-stack.css";

type Props = MotionProps & {
  /** Each child is one card. They can be any height. */
  children: ReactNode;
  /** Pixels from the top of the screen where cards stop. */
  top?: number;
  /** How much of each covered card you still see, in pixels. */
  peek?: number;
  /** Space between cards before they stack, in pixels. */
  gap?: number;
  /** How much smaller each covered card gets, from 0 to 0.2. */
  shrink?: number;
  /** How much covered cards fade, from 0 to 1. */
  dim?: number;
};

export function StickyStack({ children, top = 24, peek = 14, gap = 24, shrink = 0.05, dim = 0.25, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still, "200px") && !paused;
  const items = Children.toArray(children);
  useScroll(host, ({ view }) => {
    const cards = [...(host.current?.children ?? [])] as HTMLElement[];
    // Read everything first and write afterwards, so the browser measures the page only once.
    const at = cards.map((card) => ({ y: card.getBoundingClientRect().top, height: card.offsetHeight }));
    // A card that's taller than the screen scrolls normally. If it stuck, you could never read the end of it.
    const tall = at.map(({ height }, i) => height > view - top - i * peek);
    cards.forEach((card, i) => {
      card.toggleAttribute("data-tall", tall[i]);
      // Counts how many cards have slid over this one. Part of a card counts too.
      let covered = 0;
      for (let k = i + 1; k < cards.length; k++) covered += clamp(1 - (at[k].y - at[i].y - (k - i) * peek) / Math.max(1, at[i].height));
      const inner = card.firstElementChild as HTMLElement;
      inner.style.transform = covered && !tall[i] ? `scale(${(1 - Math.min(covered, 4) * shrink).toFixed(4)})` : "";
      inner.style.setProperty("--shade", (tall[i] ? 0 : clamp(covered) * dim).toFixed(3));
    });
  }, active);
  return (
    <div ref={host} className={`bk-sticky-stack ${className}`.trim()} style={{ ...style, "--gap": `${gap}px` } as CSSProperties} data-still={still || undefined}>
      {items.map((child, i) => <div key={i} style={{ top: top + i * peek }}><div>{child}</div></div>)}
    </div>
  );
}
