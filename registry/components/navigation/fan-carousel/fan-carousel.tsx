"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import "./fan-carousel.css";

type Slide = { src: string; /** Describes the picture for people who can't see it. */ alt: string; title?: ReactNode; text?: ReactNode };
type Props = {
  /** Says what's inside. Read out, not shown. */
  label: string;
  /** With five or more, it goes round and round. With fewer, it stops at each end. */
  slides: Slide[];
  /** Runs when another slide comes to the middle. The first is 0. */
  onSlide?: (index: number) => void;
  className?: string;
};

/** How much of the width you drag to move one slide. */
const DRAG = 0.33;

export function FanCarousel({ label, slides, onSlide, className = "" }: Props) {
  const count = slides.length;
  const round = count >= 5;
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  /** Where it is now, where it's going, and the drag in progress. */
  const wheel = useRef({ place: 0, to: 0, frame: 0, last: 0, moved: false, drag: null as null | { x: number; place: number; speed: number; px: number; time: number } });

  /** How many slides i is from the middle. Negative is to the left. */
  const from = (i: number, place: number) => (round ? i - place - count * Math.round((i - place) / count) : i - place);
  const place = (value: number) => {
    wheel.current.place = value;
    for (const [i, node] of [...(track.current?.children ?? [])].entries()) Object.entries(put(from(i, value))).forEach(([name, v]) => (node as HTMLElement).style.setProperty(name, v));
  };
  const step = (time: number) => {
    const now = wheel.current;
    const passed = Math.min(time - now.last, 40);
    now.last = time;
    const left = now.to - now.place;
    if (Math.abs(left) < 0.002) return place(now.to);
    place(now.place + left * (1 - Math.exp(-passed / 110)));
    now.frame = requestAnimationFrame(step);
  };
  const go = (to: number) => {
    const now = wheel.current;
    now.to = round ? to : Math.max(0, Math.min(count - 1, to));
    const middle = ((now.to % count) + count) % count;
    if (middle !== at) onSlide?.(middle);
    setAt(middle);
    cancelAnimationFrame(now.frame);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return place(now.to);
    now.last = performance.now();
    now.frame = requestAnimationFrame(step);
  };
  useEffect(() => {
    const now = wheel.current;
    return () => cancelAnimationFrame(now.frame);
  }, []);

  const down = (e: PointerEvent) => {
    if (e.button) return;
    const now = wheel.current;
    cancelAnimationFrame(now.frame);
    now.moved = false;
    now.drag = { x: e.clientX, place: now.place, speed: 0, px: e.clientX, time: e.timeStamp };
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const now = wheel.current;
    const d = now.drag;
    if (!d) return;
    if (!now.moved && Math.abs(e.clientX - d.x) < 5) return;
    if (!now.moved) e.currentTarget.setPointerCapture(e.pointerId);
    now.moved = true;
    const wide = e.currentTarget.clientWidth * DRAG;
    d.speed = (d.px - e.clientX) / wide / Math.max(e.timeStamp - d.time, 1);
    [d.px, d.time] = [e.clientX, e.timeStamp];
    const value = d.place + (d.x - e.clientX) / wide;
    place(round ? value : Math.max(-0.3, Math.min(count - 0.7, value)));
  };
  const up = () => {
    const now = wheel.current;
    if (!now.drag) return;
    const { speed } = now.drag;
    now.drag = null;
    go(Math.round(now.place + Math.max(-1, Math.min(1, speed * 160))));
  };
  /** Clicking a card at the side brings it to the middle. */
  const pick = (i: number) => {
    const { moved, to } = wheel.current;
    if (!moved) go(to + from(i, to));
  };
  const turn = (by: number) => go(wheel.current.to + by);
  return (
    <section className={`bk-fan-carousel ${className}`.trim()} aria-roledescription="carousel" aria-label={label}>
      <ul ref={track} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {slides.map((slide, i) => (
          <li key={slide.src} style={put(from(i, 0)) as CSSProperties} aria-hidden={i !== at || undefined} onClick={() => pick(i)}>
            <img src={slide.src} alt={slide.alt} draggable={false} />
            {(slide.title || slide.text) && <p><strong>{slide.title}</strong>{slide.text && <small>{slide.text}</small>}</p>}
          </li>
        ))}
      </ul>
      <div>
        <button type="button" aria-label="Back" aria-disabled={!round && at === 0} onClick={() => turn(-1)}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.2 4.6 6.8 10l5.4 5.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <span aria-live="polite">{at + 1} of {count}</span>
        <button type="button" aria-label="Next" aria-disabled={!round && at === count - 1} onClick={() => turn(1)}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.8 4.6 13.2 10l-5.4 5.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
    </section>
  );
}

/** Tells the CSS where a slide sits on the wheel. */
const put = (o: number): Record<string, string> => ({ "--from": o.toFixed(4), "--far": Math.abs(o).toFixed(4), "--level": String(9 - Math.min(9, Math.round(Math.abs(o)))) });
