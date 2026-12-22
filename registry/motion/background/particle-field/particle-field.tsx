"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { afford, density as sharpness, useActive, useFrame, useLatest, useSize, useStill, type MotionProps } from "../../motion-kit";
import "./particle-field.css";

type Props = MotionProps & {
  /** Particles for every 100 by 100 pixels. */
  density?: number;
  /** The colour of particles and lines. */
  color?: string;
  /** The size of the biggest particle, in pixels. */
  size?: number;
  /** How fast they drift. */
  speed?: number;
  /** Joins particles that are close together. */
  connections?: boolean;
  /** How close they have to be, in pixels. */
  distance?: number;
  /** What happens near the pointer. */
  pointer?: "push" | "gather" | "none";
  /** Shown on top. */
  children?: ReactNode;
};
type Dot = { x: number; y: number; vx: number; vy: number; far: number; turn: number };

export function ParticleField({ density = 0.9, color = "#5C6B84", size = 2.4, speed = 1, connections = true, distance = 105, pointer = "push", children, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ color, size, speed, connections, distance: Math.max(20, distance), pointer });
  const dots = useRef<Dot[]>([]), box = useRef({ width: 0, height: 0, dpr: 1 }), near = useRef<{ x: number; y: number } | null>(null);
  const fillUp = () => {
    const { width, height } = box.current, want = afford(Math.min(420, Math.round((width * height * density) / 10000)));
    dots.current.length = Math.min(dots.current.length, want);
    while (dots.current.length < want) { const angle = Math.random() * 6.28; dots.current.push({ x: Math.random() * width, y: Math.random() * height, vx: Math.cos(angle), vy: Math.sin(angle), far: Math.random(), turn: Math.random() * 6.28 }); }
  };
  const draw = () => {
    const c = canvas.current?.getContext("2d"), { width, height, dpr } = box.current, now = live.current;
    if (!c || !width) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, width, height); c.fillStyle = now.color; c.strokeStyle = now.color;
    for (const dot of dots.current) { c.globalAlpha = 0.35 + 0.65 * (1 - dot.far); c.beginPath(); c.arc(dot.x, dot.y, now.size * (0.4 + 0.6 * (1 - dot.far)) * 0.5 + 0.3, 0, 6.29); c.fill(); }
    if (now.connections) {
      // Sorts particles into squares first, so each one only looks at its neighbours.
      const cells = new Map<number, Dot[]>(), side = now.distance, row = Math.ceil(width / side) + 2;
      c.lineWidth = 0.8;
      for (const dot of dots.current) {
        const cx = Math.floor(dot.x / side) + 1, cy = Math.floor(dot.y / side) + 1;
        for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) for (const other of cells.get(y * row + x) ?? []) {
          const far = Math.hypot(dot.x - other.x, dot.y - other.y);
          if (far < side) { c.globalAlpha = (1 - far / side) ** 1.6 * 0.5 * (1 - (dot.far + other.far) * 0.25); c.beginPath(); c.moveTo(dot.x, dot.y); c.lineTo(other.x, other.y); c.stroke(); }
        }
        const key = cy * row + cx; if (!cells.has(key)) cells.set(key, []); cells.get(key)!.push(dot);
      }
    }
    c.globalAlpha = 1;
  };
  useSize(host, (width, height) => { const dpr = sharpness(1.75); box.current = { width, height, dpr }; Object.assign(canvas.current!, { width: Math.round(width * dpr), height: Math.round(height * dpr) }); fillUp(); draw(); });
  useEffect(() => { fillUp(); draw(); });
  useFrame((time, step) => {
    const { width, height } = box.current, now = live.current, at = near.current;
    for (const dot of dots.current) {
      // Wanders a little, so nothing travels in a straight line.
      const angle = Math.sin(time * 0.31 + dot.turn) * 0.9 * step, pace = 13 * (1 - dot.far * 0.6);
      [dot.vx, dot.vy] = [dot.vx * Math.cos(angle) - dot.vy * Math.sin(angle), dot.vx * Math.sin(angle) + dot.vy * Math.cos(angle)];
      const length = Math.hypot(dot.vx, dot.vy) || 1, calm = 1 - Math.exp(-1.6 * step);
      if (length !== 1) { const to = 1 + (length - 1) * (1 - calm); dot.vx *= to / length; dot.vy *= to / length; }
      if (at && now.pointer !== "none") { const dx = dot.x - at.x, dy = dot.y - at.y, far = Math.hypot(dx, dy) || 1; if (far < 150) { const push = (1 - far / 150) ** 2 * (now.pointer === "push" ? 34 : far > 34 ? -16 : 6) * step; dot.vx += (dx / far) * push; dot.vy += (dy / far) * push; } }
      dot.x += dot.vx * pace * now.speed * step; dot.y += dot.vy * pace * now.speed * step;
      if (dot.x < -12) dot.x = width + 10; else if (dot.x > width + 12) dot.x = -10;
      if (dot.y < -12) dot.y = height + 10; else if (dot.y > height + 12) dot.y = -10;
    }
    draw();
  }, active);
  const move = (event: PointerEvent<HTMLElement>) => { const at = event.currentTarget.getBoundingClientRect(); near.current = { x: event.clientX - at.left, y: event.clientY - at.top }; };
  const leave = () => { near.current = null; };
  return (
    <div ref={host} className={`bk-particle-field ${className}`.trim()} style={style} onPointerMove={still ? undefined : move} onPointerDown={still ? undefined : move} onPointerLeave={leave} onPointerCancel={leave}>
      <canvas ref={canvas} aria-hidden="true" />
      {children && <div>{children}</div>}
    </div>
  );
}
