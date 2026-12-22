"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { ease, useActive, useFrame, useLatest, useStill, type MotionProps } from "../../motion-kit";
import "./image-trail.css";

type Props = MotionProps & {
  /** The pictures, in the order they appear. */
  images: string[];
  /** The most pictures on screen at once. */
  length?: number;
  /** Pixels the pointer moves before the next picture. */
  spacing?: number;
  /** Seconds each picture stays. */
  duration?: number;
  /** The width of a picture in pixels. */
  size?: number;
  /** The most a picture leans, in degrees. */
  rotate?: number;
  /** Your heading or content. It stays above the pictures and can still be clicked. */
  children?: ReactNode;
};
type Card = { x: number; y: number; dx: number; dy: number; lean: number; age: number };

export function ImageTrail({ images, length = 7, spacing = 90, duration = 0.95, size = 190, rotate = 7, children, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null), layer = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ spacing, duration, rotate, count: images.length });
  const cards = useRef<(Card | null)[]>([]), next = useRef(0), order = useRef(0), last = useRef<{ x: number; y: number } | null>(null);
  // The same few elements are used again and again. Moving the pointer never adds more.
  useEffect(() => { cards.current = Array.from({ length }, () => null); next.current = 0; }, [length]);

  const move = (event: PointerEvent<HTMLElement>) => {
    if (!active || !images.length) return;
    const box = event.currentTarget.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top, now = live.current;
    if (!last.current) { last.current = { x, y }; return; }
    const dx = x - last.current.x, dy = y - last.current.y, far = Math.hypot(dx, dy);
    if (far < now.spacing) return;
    last.current = { x, y };
    const i = next.current++ % length, node = layer.current?.children[i] as HTMLElement | undefined;
    if (!node) return;
    cards.current[i] = { x, y, dx: (dx / far) * 34, dy: (dy / far) * 34, lean: (Math.random() - 0.5) * 2 * now.rotate, age: 0 };
    const picture = node.firstElementChild as HTMLImageElement, src = images[(next.current - 1) % images.length];
    if (picture.getAttribute("src") !== src) picture.src = src;
    node.style.zIndex = String(++order.current);
  };
  useFrame((_, step) => {
    const { duration: stay } = live.current;
    cards.current.forEach((card, i) => {
      const node = layer.current?.children[i] as HTMLElement | undefined;
      if (!card || !node) return;
      card.age += step;
      const part = card.age / stay, come = 1 - (1 - Math.min(1, part / 0.28)) ** 3, go = ease(Math.max(0, (part - 0.62) / 0.38));
      if (part >= 1) { node.style.opacity = "0"; cards.current[i] = null; return; }
      node.style.opacity = String(Math.min(1, part * 14) * (1 - go));
      // It slides on a little in the way you were moving, then shrinks as it leaves.
      node.style.transform = `translate(${(card.x + card.dx * (come - 1)).toFixed(1)}px, ${(card.y + card.dy * (come - 1) + go * 16).toFixed(1)}px) translate(-50%, -50%) rotate(${(card.lean * come).toFixed(2)}deg) scale(${(0.82 + 0.18 * come - go * 0.22).toFixed(3)})`;
    });
  }, active);

  return (
    <div ref={host} className={`bk-image-trail ${className}`.trim()} style={style} onPointerMove={move} onPointerDown={(e) => { last.current = null; move(e); }} onPointerLeave={() => { last.current = null; }}>
      {children && <div>{children}</div>}
      <div ref={layer} aria-hidden="true">
        {Array.from({ length: still ? Math.min(3, images.length) : length }, (_, i) => <span key={i} style={{ width: size }} data-still={still || undefined}><img src={images[i % images.length]} alt="" draggable={false} /></span>)}
      </div>
    </div>
  );
}
