"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { clamp, density as sharp, useActive, useLatest, useStill, type MotionProps } from "../../../motion/motion-kit";
import { LEAF_SHAPE, LEAF_VEINS, PETALS } from "../../bloom-flower";
import "./petal-cursor.css";

type Props = MotionProps & {
  /** The area it works in. Everything inside stays clickable. */
  children?: ReactNode;
  /** The shape of the petals. */
  shape?: "blossom" | "cosmos" | "daisy" | "leaf";
  /** Colours to pick from. */
  colors?: string[];
  /** Petals for every 100 pixels the pointer moves. */
  density?: number;
  /** How fast they fall. 0 lets them hang. */
  gravity?: number;
  /** Wind from the side. Below 0 blows to the left. */
  wind?: number;
  /** Seconds a petal lasts. */
  lifetime?: number;
  /** How long a petal is, in pixels. */
  size?: number;
};
type Petal = { x: number; y: number; vx: number; vy: number; turn: number; spin: number; flip: number; flap: number; age: number; life: number; size: number; look: number; phase: number };
/** More than this and nobody could tell the difference. */
const MOST = 90;

/** Draws each petal once, on a small canvas. Copying a picture is far cheaper than drawing a path. */
function sprites(shape: NonNullable<Props["shape"]>, colors: string[], size: number, ratio: number) {
  const list: [number, string, string][] = shape === "leaf" ? [[0, LEAF_SHAPE, LEAF_VEINS]] : PETALS[shape];
  return colors.flatMap((color, i) => [0, 1].map((other) => {
    // Every petal of the drawn flower is different, so they take turns.
    const [turn, outline, veins] = list[(i * 2 + other) % list.length], canvas = document.createElement("canvas"), side = Math.ceil(size * 1.6 * ratio), c = canvas.getContext("2d")!, scale = (size * ratio) / 100;
    canvas.width = canvas.height = side; c.translate(side / 2, side / 2 + 50 * scale); c.scale(scale, scale); c.rotate((-turn * Math.PI) / 180);
    c.lineJoin = c.lineCap = "round"; c.fillStyle = color; c.translate(4, 3); c.fill(new Path2D(outline)); c.translate(-4, -3);
    c.strokeStyle = "#4A2C36B3"; c.lineWidth = Math.max(3.4, 0.75 / scale); c.stroke(new Path2D(outline)); c.lineWidth *= 0.7; c.stroke(new Path2D(veins));
    return canvas;
  }));
}

export function PetalCursor({ children, shape = "blossom", colors = ["#E9B3C0", "#D58CA0", "#F4D3D6"], density = 3.4, gravity = 0.5, wind = 0.15, lifetime = 3.2, size = 22, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), still = useStill({ disabled, reducedMotion }), active = useActive(host, !still, "0px") && !paused;
  const live = useLatest({ density, gravity, wind, lifetime, size }), petals = useRef<Petal[]>([]), art = useRef<HTMLCanvasElement[]>([]), last = useRef<{ x: number; y: number; time: number; owed: number } | null>(null), start = useRef(() => {}), running = useRef(false);
  const key = `${shape}|${colors.join()}|${size}`;
  useEffect(() => { if (!still) art.current = sprites(shape, colors, size, sharp()); }, [key, still]); // eslint-disable-line react-hooks/exhaustive-deps

  const move = (e: React.PointerEvent) => {
    if (!active) return;
    const box = host.current!.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top, now = e.timeStamp, was = last.current;
    if (!was || now - was.time > 400) { last.current = { x, y, time: now, owed: 0 }; return; }
    const dx = x - was.x, dy = y - was.y, far = Math.hypot(dx, dy), ms = Math.max(1, now - was.time), { density, size, lifetime } = live.current;
    let owed = was.owed + (Math.min(far, 240) / 100) * density;
    for (; owed >= 1 && petals.current.length < MOST; owed--) {
      const t = Math.random(), push = Math.min(far / ms, 2.4) * 34;
      petals.current.push({ x: was.x + dx * t + (Math.random() - 0.5) * 14, y: was.y + dy * t + (Math.random() - 0.5) * 14, vx: (far ? dx / far : 0) * push + (Math.random() - 0.5) * 26, vy: (far ? dy / far : 0) * push * 0.6 - Math.random() * 22, turn: Math.random() * 6.3, spin: (Math.random() - 0.5) * 2.4, flip: Math.random() * 6.3, flap: 1.4 + Math.random() * 2, age: 0, life: lifetime * (0.75 + Math.random() * 0.5), size: size * (0.72 + Math.random() * 0.5), look: Math.floor(Math.random() * 99), phase: Math.random() * 6.3 });
    }
    last.current = { x, y, time: now, owed: Math.min(owed, 1) };
    if (!running.current) start.current();
  };
  // Runs only while there are petals in the air.
  useEffect(() => {
    if (!active) { petals.current = []; const c = canvas.current; c?.getContext("2d")?.clearRect(0, 0, c.width, c.height); return; }
    let frame = 0, before = 0;
    const tick = (time: number) => {
      const node = canvas.current, box = host.current, c = node?.getContext("2d"); if (!node || !box || !c) return;
      const step = before ? Math.min((time - before) / 1000, 0.05) : 1 / 60, ratio = sharp(), w = box.offsetWidth, h = box.offsetHeight, { gravity, wind } = live.current; before = time;
      if (node.width !== Math.round(w * ratio) || node.height !== Math.round(h * ratio)) { node.width = Math.round(w * ratio); node.height = Math.round(h * ratio); }
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, node.width, node.height);
      petals.current = petals.current.filter((p) => (p.age += step) < p.life && p.y < h + 30);
      for (const p of petals.current) {
        // A flat petal catches the air and slides sideways. On its edge it drops.
        p.flip += p.flap * step; const flat = Math.abs(Math.cos(p.flip)), drag = 1.1 + flat * 2.2;
        p.vy += (gravity * 190 - p.vy * drag) * step; p.vx += (wind * 130 + Math.sin(p.age * 2.1 + p.phase) * 46 * flat - p.vx * drag * 0.8) * step;
        p.x += p.vx * step; p.y += p.vy * step; p.turn += (p.spin + p.vx * 0.012) * step;
        const picture = art.current[p.look % (art.current.length || 1)]; if (!picture) continue;
        const grow = clamp(p.age / 0.16), left = clamp((p.life - p.age) / 0.9), s = (p.size / live.current.size) * grow;
        c.globalAlpha = left * left * (3 - 2 * left);
        c.setTransform(Math.cos(p.turn) * s, Math.sin(p.turn) * s, -Math.sin(p.turn) * s * (0.28 + 0.72 * flat), Math.cos(p.turn) * s * (0.28 + 0.72 * flat), p.x * ratio, p.y * ratio);
        c.drawImage(picture, -picture.width / 2, -picture.height / 2);
      }
      if (petals.current.length) frame = requestAnimationFrame(tick); else { running.current = false; before = 0; }
    };
    start.current = () => { running.current = true; before = 0; frame = requestAnimationFrame(tick); };
    return () => { cancelAnimationFrame(frame); running.current = false; start.current = () => {}; };
  }, [active, live]);
  return (
    <div ref={host} className={`bk-petal-cursor ${className}`.trim()} style={style} onPointerMove={still ? undefined : move} onPointerLeave={() => { last.current = null; }}>
      {children}
      {!still && <canvas ref={canvas} aria-hidden="true" />}
    </div>
  );
}
