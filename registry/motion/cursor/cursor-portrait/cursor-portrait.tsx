"use client";

import { useEffect, useRef, useState } from "react";
import { clamp, loadImage, useActive, useLatest, useStill, type MotionProps } from "../../motion-kit";
import "./cursor-portrait.css";

const DIRECTIONS = ["topLeft", "top", "topRight", "left", "center", "right", "bottomLeft", "bottom", "bottomRight"] as const;
export type Direction = (typeof DIRECTIONS)[number];

type Props = MotionProps & {
  /** Nine pictures of the same person, each looking a different way. Keep the size and framing the same. */
  images: Record<Direction, string>;
  /** Describes the person, such as “Portrait of Maya Osei”. */
  alt: string;
  /** How soon it looks away from the middle, from 0 to 1. */
  sensitivity?: number;
  /** Seconds to change from one picture to the next. */
  duration?: number;
  /** Follows the pointer across the whole page, or only over the portrait. */
  area?: "page" | "portrait";
};

/** Which way to look. The picture showing now keeps a little extra room, so it doesn't flicker at a border. */
export function lookTowards(x: number, y: number, middle: number, now: Direction): Direction {
  const slack = 0.14, far = Math.hypot(x, y);
  if (far < middle * (now === "center" ? 1 + slack : 1 - slack)) return "center";
  const around: Direction[] = ["right", "bottomRight", "bottom", "bottomLeft", "left", "topLeft", "top", "topRight"];
  const eighth = Math.PI / 4, angle = Math.atan2(y, x), held = around.indexOf(now);
  if (held >= 0) {
    const off = Math.abs(((angle - held * eighth + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (off < eighth / 2 + slack) return now;
  }
  return around[(Math.round(angle / eighth) + 8) % 8];
}

export function CursorPortrait({ images, alt, sensitivity = 0.6, duration = 0.14, area = "page", className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const [look, setLook] = useState<{ now: Direction; before: Direction; turn: number }>({ now: "center", before: "center", turn: 0 });
  const live = useLatest({ look, sensitivity, images });
  /** Pictures that can be shown at once, and all that have been asked for. Kept while it's on the page, so nothing loads twice. */
  const ready = useRef(new Set<Direction>(["center"])), asked = useRef(new Set<Direction>(["center"]));
  const list = DIRECTIONS.map((d) => images[d]).join("|");
  useEffect(() => { ready.current = new Set(["center"]); asked.current = new Set(["center"]); }, [list]);

  useEffect(() => {
    const node = host.current;
    if (!node || !active) return;
    let frame = 0, point: { x: number; y: number } | null = null, home = 0, wanted: Direction = "center", gone = false, filling = false;
    const line = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const turnTo = (next: Direction) => {
      if (next !== live.current.look.now && ready.current.has(next)) setLook((l) => ({ now: next, before: l.now, turn: l.turn + 1 }));
    };
    /** Loads one picture. It's decoded before it's shown, so it never flashes. One that fails is never shown. */
    const get = async (d: Direction) => {
      const src = live.current.images[d], own = ready.current;
      if (asked.current.has(d) || !src) return;
      asked.current.add(d);
      try { const image = await loadImage(src); await image.decode?.().catch(() => {}); own.add(d); if (!gone && wanted === d) turnTo(d); } catch { /* It keeps the picture it has. */ }
    };
    /** The one you point at comes first. The rest follow one by one, unless the person is saving data. */
    const fill = async () => {
      if (filling) return;
      filling = true;
      await get(wanted);
      if (!line?.saveData) for (const d of DIRECTIONS) { if (gone) break; await get(d); }
      filling = false;
    };
    const update = () => {
      frame = 0;
      if (!point) { wanted = "center"; return turnTo(wanted); }
      const box = node.getBoundingClientRect(), reach = Math.min(box.width, box.height) / 2;
      const middle = 0.25 + (1 - clamp(live.current.sensitivity)) * 1.3;
      wanted = lookTowards((point.x - box.left - box.width / 2) / reach, (point.y - box.top - box.height * 0.42) / reach, middle, live.current.look.now);
      if (ready.current.has(wanted)) turnTo(wanted); else void get(wanted);
      void fill();
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(update); };
    const move = (event: PointerEvent) => { point = { x: event.clientX, y: event.clientY }; clearTimeout(home); if (event.pointerType !== "mouse") home = window.setTimeout(leave, 1600); ask(); };
    const leave = () => { point = null; ask(); };
    // Nothing loads until someone moves a pointer. If only the picture itself reacts, any movement on the page is a good sign that it's next.
    const soon = () => void fill();
    if (area !== "page") document.addEventListener("pointermove", soon, { passive: true, once: true });
    const target: HTMLElement | Document = area === "page" ? document : node;
    target.addEventListener("pointermove", move as EventListener, { passive: true });
    target.addEventListener("pointerdown", move as EventListener, { passive: true });
    (area === "page" ? document.documentElement : node).addEventListener("pointerleave", leave);
    return () => {
      gone = true; cancelAnimationFrame(frame); clearTimeout(home); document.removeEventListener("pointermove", soon);
      target.removeEventListener("pointermove", move as EventListener); target.removeEventListener("pointerdown", move as EventListener);
      (area === "page" ? document.documentElement : node).removeEventListener("pointerleave", leave);
    };
  }, [active, area, live, list]);

  const now = still ? "center" : look.now;
  return (
    <div ref={host} role="img" aria-label={alt} className={`bk-cursor-portrait ${className}`.trim()} style={style} data-look={now}>
      {/* The last picture stays solid underneath, so the change never looks see-through. */}
      <img src={images[still ? "center" : look.before]} alt="" draggable={false} />
      <img key={look.turn} src={images[now]} alt="" draggable={false} style={{ animationDuration: `${still ? 0 : duration}s` }} data-on={look.turn > 0 || undefined} />
    </div>
  );
}
