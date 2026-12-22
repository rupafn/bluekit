"use client";

import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Scene } from "./scenes/kit";

// Each group loads only when one of its animations comes near the screen.
const load = {
  text: () => import("./scenes/text"), image: () => import("./scenes/image"), cursor: () => import("./scenes/cursor"), liquid: () => import("./scenes/liquid"),
  scroll: () => import("./scenes/scroll"), brand: () => import("./scenes/brand"), background: () => import("./scenes/background"),
} as Record<string, () => Promise<{ scenes: Record<string, Scene> }>>;
const Groups = Object.fromEntries(Object.entries(load).map(([name, get]) => [name, lazy(async () => {
  const { scenes } = await get();
  return { default: ({ id, ...rest }: { id: string } & Parameters<Scene>[0]) => scenes[id](rest) };
})]));

/** One broken demo shouldn't take the page with it. */
class Safe extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() { return this.state.broken ? <p className="mo-broken">This preview couldn&apos;t start. The code below still works.</p> : this.props.children; }
}

type Props = {
  id: string; category: string; values: Record<string, unknown>;
  /** The small version, for the gallery. */
  card?: boolean;
  paused?: boolean;
  /** Changing this starts it from the beginning. */
  turn?: number | string;
  ground?: "light" | "dark" | string;
  label: string;
};
/** Whether light words read better on this colour, such as "#15181E". */
const isDark = (hex: string) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140; };
/** Shows an animation in its scene. In the gallery it's only there while it's near the screen, so the page never runs more than a few. */
export function Stage({ id, category, values, card = false, paused = false, turn = 0, ground, label }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: card ? "60px" : "200px" });
    watcher.observe(box.current!);
    return () => watcher.disconnect();
  }, [card]);
  const Group = Groups[category];
  const p = useMemo(() => {
    const { fontSize, ...rest } = values as { fontSize?: number };
    return { ...rest, ...(fontSize ? { style: { fontSize: card ? Math.round(fontSize * 0.52 + 3) : `min(${fontSize}px, ${(fontSize / 6.2).toFixed(1)}cqi)` } } : {}), paused };
  }, [values, card, paused]);
  const plain = ground === "light" || ground === "dark" || !ground;
  return (
    <div ref={box} className="mo-stage" data-card={card || undefined} data-ground={plain ? ground : isDark(ground!) ? "dark" : "light"} style={plain ? undefined : { backgroundColor: ground }} role="group" aria-label={label}>
      <Safe key={`${id}-${turn}`}><Suspense fallback={null}>{near && <Group id={id} p={p} card={card} still={paused} />}</Suspense></Safe>
    </div>
  );
}
