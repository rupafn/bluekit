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
  const [ready, setReady] = useState<Set<Direction>>(() => new Set(["center"]));
  const live = useLatest({ look, ready, sensitivity });
  const list = DIRECTIONS.map((d) => images[d]).join("|");

  // Loads the other eight once it's on screen. One that fails is never shown.
  useEffect(() => {
    if (!active) return;
    let gone = false;
    list.split("|").forEach((src, i) => { if (src) loadImage(src).then((image) => image.decode?.().catch(() => {})).then(() => { if (!gone) setReady((all) => (all.has(DIRECTIONS[i]) ? all : new Set([...all, DIRECTIONS[i]]))); }).catch(() => {}); });
    return () => { gone = true; };
  }, [active, list]);

  useEffect(() => {
    const node = host.current;
    if (!node || !active) return;
    let frame = 0, point: { x: number; y: number } | null = null, home = 0;
    const turnTo = (next: Direction) => {
      const { look: { now }, ready: loaded } = live.current;
      if (next !== now && loaded.has(next)) setLook((l) => ({ now: next, before: l.now, turn: l.turn + 1 }));
    };
    const update = () => {
      frame = 0;
      if (!point) return turnTo("center");
      const box = node.getBoundingClientRect(), reach = Math.min(box.width, box.height) / 2;
      const middle = 0.25 + (1 - clamp(live.current.sensitivity)) * 1.3;
      turnTo(lookTowards((point.x - box.left - box.width / 2) / reach, (point.y - box.top - box.height * 0.42) / reach, middle, live.current.look.now));
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(update); };
    const move = (event: PointerEvent) => { point = { x: event.clientX, y: event.clientY }; clearTimeout(home); if (event.pointerType !== "mouse") home = window.setTimeout(leave, 1600); ask(); };
    const leave = () => { point = null; ask(); };
    const target: HTMLElement | Document = area === "page" ? document : node;
    target.addEventListener("pointermove", move as EventListener, { passive: true });
    target.addEventListener("pointerdown", move as EventListener, { passive: true });
    (area === "page" ? document.documentElement : node).addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame); clearTimeout(home);
      target.removeEventListener("pointermove", move as EventListener); target.removeEventListener("pointerdown", move as EventListener);
      (area === "page" ? document.documentElement : node).removeEventListener("pointerleave", leave);
    };
  }, [active, area, live]);

  const now = still ? "center" : look.now;
  return (
    <div ref={host} role="img" aria-label={alt} className={`bk-cursor-portrait ${className}`.trim()} style={style} data-look={now}>
      {/* The last picture stays solid underneath, so the change never looks see-through. */}
      <img src={images[still ? "center" : look.before]} alt="" draggable={false} />
      <img key={look.turn} src={images[now]} alt="" draggable={false} style={{ animationDuration: `${still ? 0 : duration}s` }} data-on={look.turn > 0 || undefined} />
    </div>
  );
}
