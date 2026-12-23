"use client";

import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { smaller, type Scene } from "./scenes/kit";

// These hold only the example around each animation. The animations themselves load one by one, when they run.
const load = {
  text: () => import("./scenes/text"), image: () => import("./scenes/image"), cursor: () => import("./scenes/cursor"), liquid: () => import("./scenes/liquid"),
  scroll: () => import("./scenes/scroll"), brand: () => import("./scenes/brand"), background: () => import("./scenes/background"),
  // BlueKit Bloom's two groups.
  motion: () => import("../bloom/scenes"), ui: () => import("../bloom/scenes"),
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
  /** Whether it runs. Leave it out to run it while it's near the screen. */
  live?: boolean;
  /** A picture of it, for when it isn't running. */
  still?: string;
  /** Milliseconds to wait before showing that picture. If the animation is ready sooner, the picture never loads. */
  stillAfter?: number;
  /** Bloom only: the variables of an aesthetic. They also paint the background. */
  look?: Record<string, string>;
  /** Bloom only: grows with what's inside, from this height. */
  tall?: number;
  children?: ReactNode;
};
/** Whether light words read better on this colour, such as "#15181E". */
const isDark = (hex: string) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 140; };
/** Says when everything around it has loaded. */
function Here({ onHere }: { onHere: (here: boolean) => void }) {
  useEffect(() => { onHere(true); return () => onHere(false); }, [onHere]);
  return null;
}
/** Shows an animation in its scene. Its size never depends on what has loaded, so the page doesn't move. */
export function Stage({ id, category, values, card = false, paused = false, turn = 0, ground, label, live, still, stillAfter = 0, look, tall, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false), [here, setHere] = useState(false), auto = live === undefined;
  const [late, setLate] = useState(!stillAfter);
  useEffect(() => {
    if (!auto) return;
    const watcher = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "200px" });
    watcher.observe(box.current!);
    return () => watcher.disconnect();
  }, [auto]);
  const Group = Groups[category], on = live ?? near;
  const waiting = Boolean(still) && !(on && here);
  useEffect(() => {
    if (!stillAfter || !waiting) return setLate(!stillAfter);
    const timer = setTimeout(() => setLate(true), stillAfter);
    return () => clearTimeout(timer);
  }, [stillAfter, waiting]);
  const p = useMemo(() => {
    const { fontSize, ...rest } = (card ? smaller(values) : values) as { fontSize?: number };
    return { ...rest, ...(fontSize ? { style: { fontSize: card ? Math.round(fontSize * 0.52 + 3) : `min(${fontSize}px, ${(fontSize / 6.2).toFixed(1)}cqi)` } } : {}), paused };
  }, [values, card, paused]);
  const plain = ground === "light" || ground === "dark" || !ground;
  return (
    <div ref={box} className="mo-stage" data-card={card || undefined} data-ground={look ? (isDark(look["--bloom-paper"] ?? "#FBF8F4") ? "dark" : "light") : plain ? ground : isDark(ground!) ? "dark" : "light"} data-bloom={look ? "" : undefined} style={look ? { ...look, minHeight: tall } as CSSProperties : plain ? undefined : { backgroundColor: ground }} role="group" aria-label={label}>
      {waiting && late && <img className="mo-still" src={still} alt="" width={700} height={496} loading="lazy" decoding="async" />}
      <Safe key={`${id}-${turn}`}><Suspense fallback={null}>{on && <><Group id={id} p={p} card={card} still={paused} /><Here onHere={setHere} /></>}</Suspense></Safe>
      {children}
    </div>
  );
}
