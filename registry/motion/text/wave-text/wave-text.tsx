"use client";

import { useRef, type ElementType } from "react";
import { letters, readOnly, useActive, useFrame, useLatest, useStill, type MotionProps } from "../../motion-kit";
import "./wave-text.css";

type Props = MotionProps & {
  text: string;
  /** The tag to use, such as "h1". */
  as?: ElementType;
  /** How far letters move, in pixels. */
  amplitude?: number;
  /** How close together the waves are. 0.5 is one wave for about 12 letters. */
  frequency?: number;
  /** Waves a second, roughly. */
  speed?: number;
  /** Which way the letters move. */
  axis?: "vertical" | "horizontal";
  /** Which way the wave travels. */
  direction?: "forward" | "backward";
  /** Leans each letter with the slope of the wave, in degrees. */
  tilt?: number;
};

export function WaveText({ text, as: Tag = "span", amplitude = 8, frequency = 0.5, speed = 1, axis = "vertical", direction = "forward", tilt = 0, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLElement>(null), moving = useRef<HTMLSpanElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ amplitude, frequency, speed, axis, direction, tilt });
  const phase = useRef(0), grown = useRef(0);
  useFrame((_, step) => {
    const now = live.current, parts = moving.current?.querySelectorAll<HTMLElement>("i");
    // Adding to the phase means a new speed never makes the wave jump.
    phase.current += step * now.speed * Math.PI * (now.direction === "forward" ? -1 : 1);
    // The wave swells from nothing when it first appears.
    grown.current = Math.min(1, grown.current + step / 0.9);
    const size = now.amplitude * (1 - (1 - grown.current) ** 3);
    parts?.forEach((part, i) => {
      const angle = phase.current + i * now.frequency, move = Math.sin(angle) * size, lean = Math.cos(angle) * now.tilt * grown.current;
      part.style.transform = `translate${now.axis === "vertical" ? "Y" : "X"}(${move.toFixed(2)}px)${now.tilt ? ` rotate(${lean.toFixed(2)}deg)` : ""}`;
    });
  }, active);
  return (
    <Tag ref={host} className={`bk-wave-text ${className}`.trim()} style={style}>
      <span style={readOnly}>{text}</span>
      <span ref={moving} aria-hidden="true">
        {/* Letters stay inside their words, so lines break in the right places. */}
        {text.split(/(\s+)/).map((word, w) => (/^\s+$/.test(word) ? " " : <b key={w}>{letters(word).map((letter, i) => <i key={i}>{letter}</i>)}</b>))}
      </span>
    </Tag>
  );
}
