"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ElementType } from "react";
import { curve, pieces, readOnly, useEntrance, useStill, type MotionProps, type TimingProps } from "../../motion-kit";
import "./text-reveal.css";

type Props = MotionProps & TimingProps & {
  text: string;
  /** The tag to use, such as "h1". */
  as?: ElementType;
  /** What moves as one. */
  by?: "letter" | "word" | "line";
  /** Where each piece comes from. */
  direction?: "up" | "down" | "left" | "right" | "none";
  /** How far each piece travels, in pixels. */
  distance?: number;
  /** Seconds between pieces. */
  stagger?: number;
};

export function TextReveal({ text, as: Tag = "p", by = "word", direction = "up", distance = 22, stagger = 0.05, duration = 0.7, delay = 0, easing = "smooth", trigger = "view", className = "", style, disabled, reducedMotion, paused, onAnimationStart, onAnimationComplete }: Props) {
  const host = useRef<HTMLElement>(null), moving = useRef<HTMLSpanElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const [steps, setSteps] = useState(() => (by === "line" ? 3 : text.split(/\s+/).length));
  const content = useMemo(() => pieces(text, by === "letter" ? "letter" : "word", (piece, i) => <i key={i} style={{ "--i": i } as CSSProperties}>{piece}</i>), [text, by]);
  // Counts the pieces. For lines, words on the same line get the same number.
  useEffect(() => {
    const parts = [...(moving.current?.querySelectorAll<HTMLElement>("i") ?? [])];
    let line = -1, top = NaN;
    parts.forEach((part, i) => {
      if (Number.isNaN(top) || Math.abs(part.offsetTop - top) > 4) { line++; top = part.offsetTop; }
      part.style.setProperty("--i", String(by === "line" ? line : i));
    });
    setSteps(by === "line" ? line + 1 : parts.length);
  }, [content, by]);
  const stage = useEntrance(host, { trigger, still, delay, length: duration + stagger * Math.max(0, steps - 1), paused, onAnimationStart, onAnimationComplete });
  const x = direction === "left" ? distance : direction === "right" ? -distance : 0, y = direction === "up" ? distance : direction === "down" ? -distance : 0;
  return (
    <Tag ref={host} className={`bk-text-reveal ${className}`.trim()} style={{ ...style, "--time": `${duration}s`, "--wait": `${delay}s`, "--gap": `${stagger}s`, "--ease": curve(easing), "--x": `${x}px`, "--y": `${y}px` } as CSSProperties} data-stage={stage} data-paused={paused || undefined}>
      <span style={readOnly}>{text}</span>
      <span ref={moving} aria-hidden="true">{content}</span>
    </Tag>
  );
}
