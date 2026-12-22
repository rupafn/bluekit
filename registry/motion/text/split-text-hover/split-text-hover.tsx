"use client";

import { useMemo, useRef, type ElementType, type PointerEvent } from "react";
import { pieces, pull, readOnly, spring, useFrame, useLatest, useStill, useActive, type MotionProps } from "../../motion-kit";
import "./split-text-hover.css";

type Props = MotionProps & {
  text: string;
  /** The tag to use, such as "h2" or "span". */
  as?: ElementType;
  /** "spread" moves letters apart. "lift" raises the ones near the pointer. */
  effect?: "spread" | "lift";
  /** How far letters move, in pixels. */
  distance?: number;
  /** How many pixels around the pointer feel it. */
  radius?: number;
  /** How firmly they spring back. */
  stiffness?: number;
  /** How soon they settle. Lower swings more. */
  damping?: number;
};
type Letter = { x: ReturnType<typeof spring>; y: ReturnType<typeof spring>; turn: ReturnType<typeof spring>; at: number; mid: number };

export function SplitTextHover({ text, as: Tag = "span", effect = "spread", distance = 18, radius = 130, stiffness = 210, damping = 19, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLElement>(null), moving = useRef<HTMLSpanElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ effect, distance, radius, stiffness, damping });
  const list = useRef<Letter[]>([]), point = useRef<{ x: number; y: number } | null>(null), moves = useRef(false);
  const content = useMemo(() => pieces(text, "letter", (letter, i) => <i key={i}>{letter}</i>), [text]);
  const parts = () => [...(moving.current?.querySelectorAll<HTMLElement>("i") ?? [])];
  const enter = () => {
    // Where each letter rests. Measured once, and not while they move.
    list.current = parts().map((part, i) => ({ ...(list.current[i] ?? { x: spring(), y: spring(), turn: spring() }), at: part.offsetLeft + part.offsetWidth / 2, mid: part.offsetTop + part.offsetHeight / 2 }));
  };
  const move = (event: PointerEvent<HTMLElement>) => {
    if (!moving.current) return;
    const box = moving.current.getBoundingClientRect();
    if (!list.current.length) enter();
    point.current = { x: event.clientX - box.left + moving.current.offsetLeft, y: event.clientY - box.top + moving.current.offsetTop };
    moves.current = true;
  };
  const leave = () => { point.current = null; };
  useFrame((_, step) => {
    if (!moves.current) return;
    const now = live.current, near = point.current, nodes = parts();
    let busy = Boolean(near);
    list.current.forEach((letter, i) => {
      let x = 0, y = 0, turn = 0;
      if (near) {
        const gap = letter.at - near.x, far = Math.hypot(gap, letter.mid - near.y), force = far < now.radius ? (1 + Math.cos((far / now.radius) * Math.PI)) / 2 : 0;
        if (now.effect === "lift") { y = -force * now.distance; turn = (gap / now.radius) * force * 9; }
        // Everything past the pointer moves over, and the nearest letters most.
        else { const side = Math.tanh(gap / 14); x = side * now.distance * (0.45 * Math.max(0, 1 - far / (now.radius * 1.8)) + 0.55 * force); turn = side * force * 5; }
      }
      const a = pull(letter.x, x, now.stiffness, now.damping, step), b = pull(letter.y, y, now.stiffness, now.damping, step), c = pull(letter.turn, turn, now.stiffness, now.damping, step);
      busy ||= a || b || c;
      nodes[i].style.transform = a || b || c || near ? `translate(${letter.x.value.toFixed(2)}px, ${letter.y.value.toFixed(2)}px) rotate(${letter.turn.value.toFixed(2)}deg)` : "";
    });
    moves.current = busy;
  }, active);
  return (
    <Tag ref={host} className={`bk-split-text-hover ${className}`.trim()} style={style} onPointerEnter={still ? undefined : enter} onPointerMove={still ? undefined : move} onPointerDown={still ? undefined : move} onPointerLeave={leave} onPointerCancel={leave}>
      <span style={readOnly}>{text}</span>
      <span ref={moving} aria-hidden="true">{content}</span>
    </Tag>
  );
}
