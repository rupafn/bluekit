"use client";

import { Component, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { demos } from "./demos";

/** One broken example shouldn't take the page with it. */
class Safe extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() { return this.state.broken ? <p className="blk-broken">This preview couldn&apos;t start. The code below still works.</p> : this.props.children; }
}

type Props = {
  id: string; values: Record<string, unknown>; answer?: string;
  /** Fills the frame from edge to edge. Otherwise it stands in the middle. */
  wide: boolean;
  /** Room kept for it, so the page doesn't move when it arrives. */
  height: number;
  dark?: boolean;
  /** The width to show it at. Leave it out for all there is. */
  width?: number;
  /** Changing this starts it again. */
  turn?: number | string;
  /** Only to look at. */
  still?: boolean;
  label: string;
  /** It uses the fonts of the Bloom pages. */
  bloom?: boolean;
};
/** A real block in a frame. Its code loads when it comes near the screen. */
export function BlockPreview({ id, values, answer, wide, height, dark, width, turn = 0, still, label, bloom }: Props) {
  const box = useRef<HTMLDivElement>(null), [near, setNear] = useState(false), Demo = demos[id];
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); watcher.disconnect(); } }, { rootMargin: "300px" });
    watcher.observe(box.current!);
    return () => watcher.disconnect();
  }, []);
  return (
    <div ref={box} className="blk-frame" data-bloom={bloom || undefined} data-wide={wide || undefined} data-dark={dark || undefined} style={{ minHeight: height, ...(typeof values.paper === "string" ? { "--frame": values.paper } : {}) } as CSSProperties} role="group" aria-label={label} inert={still}>
      <div style={{ maxWidth: width }}><Safe key={turn}><Suspense fallback={null}>{near && <Demo values={{ ...values, theme: dark ? "dark" : "light" }} answer={answer} />}</Suspense></Safe></div>
    </div>
  );
}
