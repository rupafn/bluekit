"use client";

import { useEffect, useMemo, useRef, type ElementType } from "react";
import { letters, pieces, readOnly, useEntrance, useFrame, useLatest, useStill, type MotionProps, type TimingProps } from "../../motion-kit";
import "./text-scramble.css";

type Props = MotionProps & Omit<TimingProps, "easing" | "duration"> & {
  text: string;
  /** The tag to use, such as "h1". */
  as?: ElementType;
  /** The characters to scramble with. */
  characters?: string;
  /** Letters that settle each second. */
  speed?: number;
  /** New characters each second. Kept to 24, so it never flashes too fast. */
  changes?: number;
};

export function TextScramble({ text, as: Tag = "span", characters = "ABCDEFGHJKLMNPRSTUVXYZ023456789/+", speed = 22, changes = 18, delay = 0, trigger = "view", className = "", style, disabled, reducedMotion, paused, onAnimationStart, onAnimationComplete }: Props) {
  const host = useRef<HTMLElement>(null), moving = useRef<HTMLSpanElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const count = useMemo(() => letters(text.replace(/\s+/g, "")).length, [text]);
  const stage = useEntrance(host, { trigger, still, delay, length: count / speed + 0.35, paused, onAnimationStart, onAnimationComplete });
  const live = useLatest({ characters: letters(characters || "*"), speed, changes: Math.min(24, changes), delay });
  const clock = useRef(0), last = useRef(-1);
  const content = useMemo(() => pieces(text, "letter", (letter, i) => <i key={i} data-letter={letter}><b>{letter}</b></i>), [text]);
  useEffect(() => {
    if (stage === "playing") { clock.current = 0; last.current = -1; return; }
    moving.current?.querySelectorAll<HTMLElement>("i").forEach((cell) => { delete cell.dataset.now; });
  }, [stage]);
  useFrame((_, step) => {
    clock.current += step;
    const now = live.current, time = clock.current - now.delay, turn = Math.floor(clock.current * now.changes);
    if (turn === last.current) return;
    last.current = turn;
    moving.current?.querySelectorAll<HTMLElement>("i").forEach((cell, i) => {
      const settled = time > i / now.speed + 0.25;
      if (settled) delete cell.dataset.now;
      // Letters far ahead stay empty, so your eye follows the front of the change.
      else cell.dataset.now = time < i / now.speed - 0.35 ? " " : now.characters[Math.floor(Math.random() * now.characters.length)];
    });
  }, stage === "playing" && !paused);
  return (
    <Tag ref={host} className={`bk-text-scramble ${className}`.trim()} style={style} data-stage={stage}>
      <span style={readOnly}>{text}</span>
      <span ref={moving} aria-hidden="true">{content}</span>
    </Tag>
  );
}
