"use client";

import { useMemo, useRef, type CSSProperties, type ElementType } from "react";
import { curve, letters, pieces, readOnly, useEntrance, useStill, type MotionProps, type TimingProps } from "../../motion-kit";
import "./blur-reveal.css";

type Props = MotionProps & TimingProps & {
  text: string;
  /** The tag to use, such as "h1". */
  as?: ElementType;
  /** What moves as one. */
  by?: "letter" | "word" | "all";
  /** How blurred it starts, in pixels. */
  blur?: number;
  /** Spreads the letters at the start, so they gather as they get sharp. Measured in em. */
  spread?: number;
  /** Comes into focus from the middle outwards. */
  from?: "start" | "center" | "end";
  /** Seconds between pieces. */
  stagger?: number;
};

export function BlurReveal({ text, as: Tag = "p", by = "word", blur = 14, spread = 0.12, from = "start", stagger = 0.09, duration = 1.1, delay = 0, easing = "smooth", trigger = "view", className = "", style, disabled, reducedMotion, paused, onAnimationStart, onAnimationComplete }: Props) {
  const host = useRef<HTMLElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const steps = by === "all" ? 1 : by === "word" ? text.split(/\s+/).length : letters(text.replace(/\s+/g, "")).length;
  const content = useMemo(() => pieces(text, by === "letter" ? "letter" : "word", (piece, i) => {
    const order = by === "all" ? 0 : from === "start" ? i : from === "end" ? steps - 1 - i : Math.abs(i - (steps - 1) / 2);
    return <i key={i} style={{ "--i": order } as CSSProperties}>{piece}</i>;
  }), [text, by, from, steps]);
  const stage = useEntrance(host, { trigger, still, delay, length: duration + stagger * Math.max(0, steps - 1), paused, onAnimationStart, onAnimationComplete });
  return (
    <Tag ref={host} className={`bk-blur-reveal ${className}`.trim()} style={{ ...style, "--time": `${duration}s`, "--wait": `${delay}s`, "--gap": `${stagger}s`, "--ease": curve(easing), "--blur": `${blur}px`, "--spread": `${spread}em` } as CSSProperties} data-stage={stage} data-paused={paused || undefined}>
      <span style={readOnly}>{text}</span>
      <span aria-hidden="true">{content}</span>
    </Tag>
  );
}
