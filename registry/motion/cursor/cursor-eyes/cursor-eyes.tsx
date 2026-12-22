"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { clamp, pull, spring, useActive, useFrame, useLatest, useStill, type MotionProps } from "../../motion-kit";
import "./cursor-eyes.css";

export type Eye = {
  /** The middle of the eye, in percent of the drawing. */
  x: number;
  y: number;
  /** The width of the eye, in percent of the drawing. */
  size: number;
  /** Height compared with width. 1 is round. */
  tall?: number;
};
type Props = MotionProps & {
  /** Your own drawing, such as an SVG. The eyes sit on top. Leave it out for eyes alone. */
  children?: ReactNode;
  /** Where the eyes go. */
  eyes?: Eye[];
  /** The size of the pupil compared with the eye, from 0 to 1. */
  pupil?: number;
  /** The white of the eye. */
  color?: string;
  /** The pupil's colour. */
  pupilColor?: string;
  /** Blinks now and then. */
  blink?: boolean;
  /** Looks around when nothing has moved for a while. */
  idle?: boolean;
  /** How quickly the eyes catch up. */
  stiffness?: number;
};

const PAIR: Eye[] = [{ x: 27, y: 50, size: 42, tall: 1.15 }, { x: 73, y: 50, size: 42, tall: 1.15 }];

export function CursorEyes({ children, eyes = PAIR, pupil = 0.46, color = "#FFFFFF", pupilColor = "#18181B", blink = true, idle = true, stiffness = 170, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null), pupils = useRef<(HTMLElement | null)[]>([]), whites = useRef<(HTMLElement | null)[]>([]);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ eyes, pupil, blink, idle, stiffness });
  const point = useRef<{ x: number; y: number; at: number } | null>(null);
  const springs = useRef<{ x: ReturnType<typeof spring>; y: ReturnType<typeof spring> }[]>([]);
  const blinks = useRef({ next: 2, part: 1 }), glance = useRef({ x: 0, y: 0, next: 0 });

  useEffect(() => {
    if (!active) return;
    const move = (event: PointerEvent) => { point.current = { x: event.clientX, y: event.clientY, at: performance.now() }; };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerdown", move, { passive: true });
    return () => { document.removeEventListener("pointermove", move); document.removeEventListener("pointerdown", move); };
  }, [active]);

  useFrame((time, step) => {
    const now = live.current, resting = !point.current || performance.now() - point.current.at > 3500;
    if (resting && now.idle && time > glance.current.next) glance.current = { x: (Math.random() - 0.5) * 1.5, y: (Math.random() - 0.5) * 0.8, next: time + 1.2 + Math.random() * 2.4 };
    if (now.blink && time > blinks.current.next) blinks.current = { next: time + 2.4 + Math.random() * 3.6, part: 0 };
    blinks.current.part = Math.min(1, blinks.current.part + step / 0.19);
    const open = now.blink ? 1 - Math.sin(blinks.current.part * Math.PI) * 0.94 : 1;
    now.eyes.forEach((eye, i) => {
      const white = whites.current[i], dot = pupils.current[i];
      if (!white || !dot) return;
      const box = white.getBoundingClientRect(), s = (springs.current[i] ??= { x: spring(), y: spring() });
      let x = 0, y = 0;
      if (!resting && point.current) {
        const dx = point.current.x - box.left - box.width / 2, dy = point.current.y - box.top - box.height / 2, far = Math.hypot(dx, dy) || 1;
        // Near things pull the pupil a little, and far things all the way.
        const reach = far / (far + box.width * 0.55);
        x = (dx / far) * reach; y = (dy / far) * reach;
      } else if (now.idle) { x = glance.current.x; y = glance.current.y; }
      pull(s.x, x, now.stiffness, 20, step); pull(s.y, y, now.stiffness, 20, step);
      // Never leaves the white, even when the spring overshoots.
      const length = Math.max(1, Math.hypot(s.x.value, s.y.value)), room = (1 - now.pupil) * 0.86;
      const px = clamp(s.x.value / length, -1, 1) * room * 50, py = clamp(s.y.value / length, -1, 1) * room * 50;
      dot.style.transform = `translate(-50%, -50%) translate(${(px / now.pupil).toFixed(2)}%, ${((py / now.pupil) * (eye.tall ?? 1)).toFixed(2)}%) scale(${(1 - Math.hypot(px, py) * 0.0022).toFixed(3)})`;
      white.style.transform = `translate(-50%, -50%) scaleY(${open.toFixed(3)})`;
    });
  }, active);

  return (
    <div ref={host} className={`bk-cursor-eyes ${className}`.trim()} style={style}>
      {children}
      <div aria-hidden="true">
        {eyes.map((eye, i) => (
          <span key={i} ref={(node) => { whites.current[i] = node; }} style={{ left: `${eye.x}%`, top: `${eye.y}%`, width: `${eye.size}%`, aspectRatio: `1 / ${eye.tall ?? 1}`, backgroundColor: color }}>
            <i ref={(node) => { pupils.current[i] = node; }} style={{ width: `${pupil * 100}%`, backgroundColor: pupilColor }} />
          </span>
        ))}
      </div>
    </div>
  );
}
