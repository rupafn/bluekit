"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { density, pull, spring, useActive, useFrame, useLatest, useSize, useStill, type MotionProps } from "../../motion-kit";
import "./interactive-grid.css";

type Props = MotionProps & {
  /** The size of a square, in pixels. */
  cell?: number;
  /** The colour of the lines. */
  color?: string;
  /** The colour of the lines near the pointer. */
  activeColor?: string;
  /** How far lines move away from the pointer, in pixels. */
  strength?: number;
  /** How far from the pointer lines feel it, in pixels. */
  radius?: number;
  /** Line thickness in pixels. */
  lineWidth?: number;
  /** Shown on top. */
  children?: ReactNode;
};

export function InteractiveGrid({ cell = 36, color = "#8A93A633", activeColor = "#2F62D8", strength = 16, radius = 170, lineWidth = 1, children, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ cell: Math.max(8, cell), color, activeColor, strength, radius, lineWidth });
  const box = useRef({ width: 0, height: 0, dpr: 1 }), x = useRef(spring()), y = useRef(spring()), on = useRef(spring()), goal = useRef({ x: 0, y: 0, on: 0 }), dirty = useRef(true);
  const draw = () => {
    const c = canvas.current?.getContext("2d"), { width, height, dpr } = box.current, now = live.current, near = { x: x.current.value, y: y.current.value, on: on.current.value };
    if (!c || !width) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, width, height); c.lineWidth = now.lineWidth;
    const reach = now.radius, startX = (width % now.cell) / 2, startY = (height % now.cell) / 2;
    const move = (px: number, py: number): [number, number] => {
      const dx = px - near.x, dy = py - near.y, far = Math.hypot(dx, dy);
      if (far >= reach || far < 0.01 || !near.on) return [px, py];
      // Strongest a little way out. At the very middle there's no direction to move in.
      const part = far / reach, push = now.strength * near.on * Math.sin(part * Math.PI) * (1 - part) * 1.75;
      return [px + (dx / far) * push, py + (dy / far) * push];
    };
    const line = (across: boolean, at: number, from: number, to: number) => {
      const bends = near.on > 0.003 && Math.abs(at - (across ? near.y : near.x)) < reach;
      for (let p = from, first = true; ; first = false) {
        const [a, b] = across ? move(p, at) : move(at, p);
        if (first) c.moveTo(a, b); else c.lineTo(a, b);
        if (p >= to) break;
        p = Math.min(to, p + (bends ? 6 : to - from));
      }
    };
    const all = () => { c.beginPath(); for (let at = startX; at <= width; at += now.cell) line(false, at, 0, height); for (let at = startY; at <= height; at += now.cell) line(true, at, 0, width); c.stroke(); };
    c.strokeStyle = now.color; all();
    if (near.on > 0.003) {
      // The same lines once more in the second colour, fading out from the pointer.
      const glow = c.createRadialGradient(near.x, near.y, 0, near.x, near.y, reach);
      glow.addColorStop(0, now.activeColor); glow.addColorStop(1, "transparent");
      c.globalAlpha = Math.min(1, near.on * 0.75); c.strokeStyle = glow; c.save(); c.beginPath(); c.rect(near.x - reach, near.y - reach, reach * 2, reach * 2); c.clip(); all(); c.restore(); c.globalAlpha = 1;
    }
  };
  useSize(host, (width, height) => { const dpr = density(2); box.current = { width, height, dpr }; Object.assign(canvas.current!, { width: Math.round(width * dpr), height: Math.round(height * dpr) }); draw(); });
  useEffect(() => { dirty.current = true; draw(); });
  useFrame((_, step) => {
    const to = goal.current, busy = [pull(x.current, to.x, 150, 22, step), pull(y.current, to.y, 150, 22, step), pull(on.current, to.on, 60, 13, step)].some(Boolean);
    if (busy || dirty.current) { draw(); dirty.current = false; }
  }, active);
  const move = (event: PointerEvent<HTMLElement>) => {
    const at = event.currentTarget.getBoundingClientRect();
    goal.current = { x: event.clientX - at.left, y: event.clientY - at.top, on: 1 };
    if (on.current.value < 0.02) { x.current = spring(goal.current.x); y.current = spring(goal.current.y); }
  };
  const leave = () => { goal.current.on = 0; };
  return (
    <div ref={host} className={`bk-interactive-grid ${className}`.trim()} style={style} onPointerMove={still ? undefined : move} onPointerDown={still ? undefined : move} onPointerLeave={leave} onPointerCancel={leave}>
      <canvas ref={canvas} aria-hidden="true" />
      {children && <div>{children}</div>}
    </div>
  );
}
