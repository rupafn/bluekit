"use client";

import { Fragment, useRef, useState, type CSSProperties, type ElementType } from "react";
import { curve, readOnly, useEntrance, useSize, useStill, type MotionProps, type TimingProps } from "../../motion-kit";
import "./masked-text-reveal.css";

type Props = MotionProps & TimingProps & {
  /** Use \n where you want a new line. Long lines wrap by themselves. */
  text: string;
  /** The tag to use, such as "h1". */
  as?: ElementType;
  /** Where the text comes from. */
  direction?: "up" | "down" | "left" | "right";
  /** Seconds between lines. */
  stagger?: number;
  /** Leans each line as it comes in, in degrees. */
  tilt?: number;
};

export function MaskedTextReveal({ text, as: Tag = "p", direction = "up", stagger = 0.11, tilt = 0, duration = 1, delay = 0, easing = "smooth", trigger = "view", className = "", style, disabled, reducedMotion, paused, onAnimationStart, onAnimationComplete }: Props) {
  const host = useRef<HTMLElement>(null), measure = useRef<HTMLSpanElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const [lines, setLines] = useState(() => text.split("\n"));
  // Finds where the browser breaks the lines, so each one can have its own edge to come out from.
  useSize(host, () => {
    const words = [...(measure.current?.querySelectorAll<HTMLElement>("i") ?? [])], found: string[] = [];
    let top: number | null = null;
    for (const word of words) {
      if (top === null || Math.abs(word.offsetTop - top) > 4) { found.push(""); top = word.offsetTop; }
      found[found.length - 1] += `${found.at(-1) ? " " : ""}${word.textContent}`;
    }
    if (found.length) setLines((now) => (now.join("\n") === found.join("\n") ? now : found));
  });
  const stage = useEntrance(host, { trigger, still, delay, length: duration + stagger * Math.max(0, lines.length - 1), paused, onAnimationStart, onAnimationComplete });
  return (
    <Tag ref={host} className={`bk-masked-text-reveal ${className}`.trim()} style={{ ...style, "--time": `${duration}s`, "--ease": curve(easing), "--tilt": `${tilt}deg` } as CSSProperties} data-stage={stage} data-from={direction} data-paused={paused || undefined}>
      <span style={readOnly}>{text.replaceAll("\n", " ")}</span>
      <span ref={measure} aria-hidden="true" data-measure>{text.split("\n").map((line, l) => <Fragment key={l}>{l > 0 && <br />}{line.split(/\s+/).map((word, i) => <Fragment key={i}><i>{word}</i>{" "}</Fragment>)}</Fragment>)}</span>
      <span aria-hidden="true" data-lines>{lines.map((line, i) => <b key={i}><span style={{ animationDelay: `${(delay + i * stagger).toFixed(3)}s` }}>{line || " "}</span></b>)}</span>
    </Tag>
  );
}
