"use client";

// Shared by BlueKit Bloom's components. It needs only React.
import { useCallback, useRef, useState, type CSSProperties } from "react";

/** The colours every Bloom component reads. Set them once on a page, and everything matches. Each one has a fallback, so none are needed. */
export type BloomStyle = CSSProperties & Partial<Record<`--${string}`, string | number>>;

/** The same numbers every time for the same seed, so a server and a browser draw the same flower. */
export function seeded(seed: number) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return (low = 0, high = 1) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return low + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (high - low);
  };
}
/** Short numbers, so the markup stays small and is the same everywhere. */
export const n = (value: number) => Number(value.toFixed(1));

/** A value the parent can keep, or that the component keeps by itself. */
export function useOwn<T>(value: T | undefined, first: T, onChange?: (next: T) => void) {
  const [own, setOwn] = useState(first), held = value !== undefined, now = held ? value : own;
  const latest = useRef({ now, held, onChange });
  latest.current = { now, held, onChange };
  const set = useCallback((next: T | ((now: T) => T)) => {
    const { now, held, onChange } = latest.current, to = typeof next === "function" ? (next as (now: T) => T)(now) : next;
    if (Object.is(to, now)) return;
    if (!held) { latest.current.now = to; setOwn(to); }
    onChange?.(to);
  }, []);
  return [now, set] as const;
}
/** Read out by screen readers, but not shown. */
export const unseen: CSSProperties = { position: "absolute", width: 1, height: 1, margin: -1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" };
