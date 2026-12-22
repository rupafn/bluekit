"use client";

import { lazy, useEffect, useRef, type ComponentType, type ReactNode } from "react";

/** Values from the playground, plus paused, ready to spread onto a component. */
export type SceneProps = { p: Record<string, any>; card: boolean; still: boolean };
export type Scene = (props: SceneProps) => ReactNode;

/** A component that only loads when its scene is shown. */
export const part = <P,>(load: () => Promise<ComponentType<P>>) => lazy(async () => ({ default: (await load()) as ComponentType<any> }));
/** The size of a picture that suits the place. The gallery shows them small. */
export const picture = (src: string, card: boolean) => (card ? src.replace(/^\/(motion|examples)\/([\w-]+\.webp)$/, "/$1/small/$2") : src);
/** The same for every picture in an animation's settings. */
export const smaller = <T,>(values: T): T => JSON.parse(JSON.stringify(values), (_, v) => (typeof v === "string" ? picture(v, true) : v));

/** A small page inside the demo. It scrolls by itself, slowly, until someone takes over. */
export function Page({ children, still, card, start = 0 }: { children: ReactNode; still: boolean; card: boolean; start?: number }) {
  const box = useRef<HTMLDivElement>(null), mine = useRef(false);
  useEffect(() => {
    const node = box.current;
    if (!node || still || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0, last = 0, wait = 0.7, way = 1, seen = false, at = start * (node.scrollHeight - node.clientHeight);
    node.scrollTop = at;
    const watcher = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; last = 0; if (seen && !frame) frame = requestAnimationFrame(tick); });
    const stop = () => { mine.current = true; };
    const tick = (now: number) => {
      frame = 0;
      if (mine.current || !seen) return;
      const step = last ? Math.min(0.05, (now - last) / 1000) : 0, end = node.scrollHeight - node.clientHeight;
      last = now; wait -= step;
      if (wait <= 0) {
        at += way * step * (card ? 58 : 105); node.scrollTop = at;
        if (at >= end) { at = end; way = -1; wait = 1.4; } else if (at <= 0) { at = 0; way = 1; wait = 1.2; }
      }
      frame = requestAnimationFrame(tick);
    };
    watcher.observe(node);
    for (const event of ["wheel", "touchstart", "keydown", "pointerdown"]) node.addEventListener(event, stop, { passive: true });
    return () => { cancelAnimationFrame(frame); watcher.disconnect(); for (const event of ["wheel", "touchstart", "keydown", "pointerdown"]) node.removeEventListener(event, stop); };
  }, [still, card, start]);
  return <div ref={box} className="mo-page" tabIndex={card ? -1 : 0} role="group" aria-label="Example page. Scroll it to try the animation.">{children}</div>;
}
