"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { density, pull, spring, useActive, useFrame, useLatest, useSize, useStill, type MotionProps } from "../../motion-kit";
import "./dot-wave.css";

type Props = MotionProps & {
  /** The colour of the dots. */
  color?: string;
  /** The space between dots, in pixels at the front. */
  spacing?: number;
  /** The size of the nearest dots, in pixels. */
  size?: number;
  /** How high the waves are. */
  amplitude?: number;
  /** How many waves fit in the field. */
  frequency?: number;
  /** How fast they move. */
  speed?: number;
  /** How flat you see the field: 0 is from above, and 1 is from the side. */
  perspective?: number;
  /** Presses the dots down around the pointer. */
  interactive?: boolean;
  /** Shown on top. */
  children?: ReactNode;
};

export function DotWave({ color = "#3E6BB5", spacing = 26, size = 3.2, amplitude = 26, frequency = 1, speed = 1, perspective = 0.7, interactive = true, children, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ color, spacing: Math.max(9, spacing), size, amplitude, frequency, speed, perspective, interactive });
  const box = useRef({ width: 0, height: 0, dpr: 1 }), phase = useRef(0), x = useRef(spring()), y = useRef(spring()), on = useRef(spring()), goal = useRef({ x: 0, y: 0, on: 0 });
  const draw = () => {
    const c = canvas.current?.getContext("2d"), { width, height, dpr } = box.current, now = live.current, t = phase.current;
    if (!c || !width) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, width, height); c.fillStyle = now.color;
    // Rows go back into the distance. Each is drawn smaller, closer together and higher up.
    const flat = 0.15 + now.perspective * 0.72, rows = Math.ceil((height / now.spacing) * (1 + flat * 1.6)), reach = Math.max(width, height) * 0.26;
    for (let r = rows; r >= 0; r--) {
      const far = r / rows, near = 1 / (1 + far * 3.4 * flat), base = height * (1.04 - (1 - near) * (0.86 / (1 - 1 / (1 + 3.4 * flat)))), gap = now.spacing * near;
      const half = Math.ceil(width / 2 / gap) + 1, group = 0.18 + 0.82 * near * near;
      // One fade for each row keeps this fast enough for thousands of dots.
      c.globalAlpha = Math.min(1, group * (0.55 + 0.45 * near)); c.beginPath();
      for (let i = -half; i <= half; i++) {
        const wx = i / 14, wz = r / 14;
        const wave = Math.sin((wx * 1.9 + t * 1.1) * now.frequency) * 0.5 + Math.sin((wz * 2.6 - t * 1.4 + wx * 0.7) * now.frequency) * 0.42 + Math.sin((wx * 1.1 - wz * 1.7 + t * 0.7) * now.frequency) * 0.35;
        const px = width / 2 + i * gap; let py = base - wave * now.amplitude * near, extra = 1 + wave * 0.28;
        if (on.current.value > 0.01) { const push = Math.exp(-(((px - x.current.value) ** 2 + ((py - y.current.value) * 1.7) ** 2) / (reach * reach)) * 3.2) * on.current.value; py += push * now.amplitude * 1.5 * near; extra += push * 0.9; }
        const radius = Math.max(0.35, (now.size / 2) * near * extra);
        if (px < -4 || px > width + 4) continue;
        c.moveTo(px + radius, py); c.arc(px, py, radius, 0, 6.29);
      }
      c.fill();
    }
    c.globalAlpha = 1;
  };
  useSize(host, (width, height) => { const dpr = density(2); box.current = { width, height, dpr }; Object.assign(canvas.current!, { width: Math.round(width * dpr), height: Math.round(height * dpr) }); draw(); });
  useEffect(() => { draw(); });
  useFrame((_, step) => {
    const now = live.current, to = goal.current;
    phase.current += step * now.speed;
    pull(x.current, to.x, 60, 14, step); pull(y.current, to.y, 60, 14, step); pull(on.current, now.interactive ? to.on : 0, 26, 9, step);
    draw();
  }, active);
  const move = (event: PointerEvent<HTMLElement>) => {
    const at = event.currentTarget.getBoundingClientRect();
    goal.current = { x: event.clientX - at.left, y: event.clientY - at.top, on: 1 };
    if (on.current.value < 0.02) { x.current = spring(goal.current.x); y.current = spring(goal.current.y); }
  };
  const leave = () => { goal.current.on = 0; };
  return (
    <div ref={host} className={`bk-dot-wave ${className}`.trim()} style={style} onPointerMove={still ? undefined : move} onPointerDown={still ? undefined : move} onPointerLeave={leave} onPointerCancel={leave}>
      <canvas ref={canvas} aria-hidden="true" />
      {children && <div>{children}</div>}
    </div>
  );
}
