"use client";

import { useMemo, useRef, type CSSProperties, type ElementType } from "react";
import { clamp, pieces, readOnly, useActive, useScroll, useStill, type MotionProps } from "../../motion-kit";
import "./scroll-text-highlight.css";

type Props = MotionProps & {
  text: string;
  /** The tag to use, such as "p" or "h2". */
  as?: ElementType;
  /** How visible words are before their turn, from 0 to 1. Keep it high enough to read. */
  dim?: number;
  /** The colour of words once they've had their turn. */
  color?: string;
  /** Where the text starts to light up: 1 is the bottom of the screen and 0 is the top. */
  start?: number;
  /** Where the last word lights up. */
  end?: number;
  /** How many words change at the same time. */
  spread?: number;
};

export function ScrollTextHighlight({ text, as: Tag = "p", dim = 0.28, color, start = 0.85, end = 0.4, spread = 4, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLElement>(null), moving = useRef<HTMLSpanElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still, "200px") && !paused;
  const content = useMemo(() => pieces(text, "word", (word, i) => <i key={i}>{word}</i>), [text]);
  useScroll(host, ({ top, height, view }) => {
    const words = moving.current?.querySelectorAll<HTMLElement>("i");
    if (!words) return;
    const from = view * start, to = view * end - height, part = clamp((from - top) / Math.max(1, from - to)), front = part * (words.length + spread);
    words.forEach((word, i) => { word.style.setProperty("--lit", clamp((front - i) / Math.max(1, spread)).toFixed(3)); });
  }, active);
  return (
    <Tag ref={host} className={`bk-scroll-text-highlight ${className}`.trim()} style={{ ...style, "--dim": dim, "--to": color ?? "currentColor" } as CSSProperties} data-still={still || undefined}>
      <span style={readOnly}>{text}</span>
      <span ref={moving} aria-hidden="true">{content}</span>
    </Tag>
  );
}
