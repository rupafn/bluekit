"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { afford, density, drawFitted, loadImage, paintWords, useActive, useFrame, useInk, useLatest, useSize, useStill, type MotionProps } from "../../motion-kit";
import "./particle-logo.css";

type Props = MotionProps & {
  /** A logo or picture with a see-through background. SVG, PNG and WebP all work. */
  src?: string;
  /** Describes the picture. */
  alt?: string;
  /** Words to use in place of a picture. They take the font of the page. */
  text?: string;
  /** One colour for every particle. Leave it out to keep the picture's own colours. */
  color?: string;
  /** The most particles. Small screens use fewer. */
  particleCount?: number;
  /** The size of a particle in pixels. */
  particleSize?: number;
  /** How quickly they fly into place. */
  speed?: number;
  /** Moves particles away from the pointer. */
  interactive?: boolean;
  /** How far from the pointer they move, in pixels. */
  radius?: number;
  /** Where they start from. */
  from?: "scatter" | "center" | "below";
  onAnimationComplete?: () => void;
};
type Dot = { x: number; y: number; vx: number; vy: number; toX: number; toY: number; wait: number; size: number; fill: number };

export function ParticleLogo({ src, alt = "", text, color, particleCount = 1800, particleSize = 1.8, speed = 1, interactive = true, radius = 70, from = "scatter", className = "", style, disabled, reducedMotion, paused, onAnimationComplete }: Props) {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), words = useRef<HTMLSpanElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const [failed, setFailed] = useState(false);
  const live = useLatest({ particleSize, speed, radius, interactive });
  const done = useLatest(onAnimationComplete);
  const all = useRef<{ dots: Dot[]; fills: string[]; width: number; height: number; dpr: number; age: number; told: boolean }>({ dots: [], fills: [], width: 0, height: 0, dpr: 1, age: 0, told: false });
  const pointer = useRef<{ x: number; y: number } | null>(null), turn = useRef(0);
  /** Everything is in place and nobody is touching it, so there is nothing to draw. */
  const rest = useRef(false);
  useEffect(() => { rest.current = false; });

  const ink = useInk(words, !still && !src);
  useSize(host, async (width, height) => {
    const mine = ++turn.current;
    try {
      const picture = src ? await loadImage(src) : null;
      await document.fonts?.ready;
      if (mine !== turn.current || !host.current || !canvas.current) return;
      const sheet = Object.assign(document.createElement("canvas"), { width, height }), c = sheet.getContext("2d", { willReadFrequently: true })!;
      if (picture) { const pad = Math.min(width, height) * 0.1; c.translate(pad, pad); drawFitted(c, picture, width - pad * 2, height - pad * 2, "contain"); }
      else if (words.current) { const a = words.current.getBoundingClientRect(), b = host.current.getBoundingClientRect(), k = b.width / width || 1; c.translate((a.left - b.left) / k, (a.top - b.top) / k); paintWords(c, words.current, color); }
      const { data } = c.getImageData(0, 0, width, height);
      let area = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 128) area++;
      if (!area) throw new Error("There's nothing to draw.");
      // A slightly uneven grid. Evenly spaced looks printed, and random leaves holes.
      const most = Math.min(afford(particleCount), Math.round(width * height * 0.02) + 400), gap = Math.max(1, Math.sqrt(area / most)), dots: Dot[] = [], fills: string[] = [], known = new Map<string, number>(), old = all.current.dots;
      for (let y = gap / 2; y < height; y += gap) for (let x = gap / 2; x < width; x += gap) {
        const px = Math.min(width - 1, Math.max(0, Math.round(x + (Math.random() - 0.5) * gap * 0.7))), py = Math.min(height - 1, Math.max(0, Math.round(y + (Math.random() - 0.5) * gap * 0.7))), at = (py * width + px) * 4;
        if (data[at + 3] < 128) continue;
        const fill = color && picture ? color : `rgb(${data[at] & 248},${data[at + 1] & 248},${data[at + 2] & 248})`;
        if (!known.has(fill)) { known.set(fill, fills.length); fills.push(fill); }
        const angle = Math.random() * Math.PI * 2, far = Math.max(width, height) * (0.35 + Math.random() * 0.4), before = old[dots.length];
        const start = before ?? (from === "center" ? { x: width / 2, y: height / 2 } : from === "below" ? { x: px + (Math.random() - 0.5) * 60, y: height + 20 + Math.random() * 80 } : { x: width / 2 + Math.cos(angle) * far, y: height / 2 + Math.sin(angle) * far * 0.7 });
        dots.push({ x: start.x, y: start.y, vx: 0, vy: 0, toX: px, toY: py, wait: before ? 0 : (px / width) * 0.55 + Math.random() * 0.45, size: 0.7 + Math.random() * 0.6, fill: known.get(fill)! });
      }
      // Drawing one colour at a time is much faster.
      dots.sort((a, b) => a.fill - b.fill);
      const dpr = density(2);
      Object.assign(canvas.current, { width: Math.round(width * dpr), height: Math.round(height * dpr) });
      all.current = { ...all.current, dots, fills, width, height, dpr };
      rest.current = false;
      setFailed(false);
    } catch { if (mine === turn.current) setFailed(true); }
  }, !still, [src, text, color, particleCount, from, ink].join("|"));

  useFrame((_, step) => {
    const it = all.current, c = canvas.current?.getContext("2d"), now = live.current;
    if (!c || !it.dots.length || (rest.current && !pointer.current)) return;
    it.age += step * now.speed;
    c.setTransform(it.dpr, 0, 0, it.dpr, 0, 0);
    c.clearRect(0, 0, it.width, it.height);
    const time = step * now.speed, near = pointer.current, reach = now.radius * now.radius;
    let fill = -1, away = 0, moving = false;
    for (const dot of it.dots) {
      if (it.age > dot.wait) {
        let ax = (dot.toX - dot.x) * 46, ay = (dot.toY - dot.y) * 46;
        if (near) {
          const dx = dot.x - near.x, dy = dot.y - near.y, far = dx * dx + dy * dy;
          if (far < reach) { const push = (1 - far / reach) ** 2 * 5200, length = Math.sqrt(far) || 1; ax += (dx / length) * push; ay += (dy / length) * push; }
        }
        // A little less damping than needed to stop dead, so they settle in like dust.
        const drag = Math.exp(-10.5 * time);
        dot.vx = (dot.vx + ax * time) * drag; dot.vy = (dot.vy + ay * time) * drag;
        dot.x += dot.vx * time; dot.y += dot.vy * time;
      }
      if (Math.abs(dot.toX - dot.x) + Math.abs(dot.toY - dot.y) > 1.5) away++;
      if (it.age <= dot.wait || Math.abs(dot.vx) + Math.abs(dot.vy) > 0.6 || Math.abs(dot.toX - dot.x) + Math.abs(dot.toY - dot.y) > 0.15) moving = true;
      if (dot.fill !== fill) { if (fill >= 0) c.fill(); fill = dot.fill; c.fillStyle = it.fills[fill]; c.beginPath(); }
      const r = (now.particleSize * dot.size) / 2 + 0.2;
      if (r < 1.1) c.rect(dot.x - r, dot.y - r, r * 2, r * 2); else { c.moveTo(dot.x + r, dot.y); c.arc(dot.x, dot.y, r, 0, Math.PI * 2); }
    }
    c.fill();
    rest.current = !moving && !near;
    if (!it.told && it.age > 1 && away < it.dots.length * 0.02) { it.told = true; done.current?.(); }
  }, active && !failed);

  const at = (event: PointerEvent<HTMLElement>) => { const box = event.currentTarget.getBoundingClientRect(); pointer.current = interactive ? { x: event.clientX - box.left, y: event.clientY - box.top } : null; };
  const plain = still || failed;
  return (
    <div ref={host} className={`bk-particle-logo ${className}`.trim()} style={style} data-plain={plain || undefined} onPointerMove={at} onPointerDown={at} onPointerUp={(e) => { if (e.pointerType !== "mouse") pointer.current = null; }} onPointerLeave={() => { pointer.current = null; }}>
      {src ? <img src={src} alt={alt} /> : <span ref={words} style={{ color }}>{text}</span>}
      {!plain && <canvas ref={canvas} aria-hidden="true" />}
    </div>
  );
}
