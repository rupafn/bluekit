"use client";

// Shared by BlueKit's Bloom blocks: colours, decoration, type, and keeping something on a person's own device. It needs only React.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from "react";
import { block, type BlockProps } from "./block-kit";
import "./bloom-block.css";

export type BloomPalette = "rosewater" | "matcha" | "lavender" | "buttercream" | "porcelain" | "cherry" | "mocha" | "midnight";
/** Options every Bloom block has, as well as the ones all blocks have. */
export type BloomLook = {
  /** A set of colours. Leave it out to follow the --bloom- variables of the page. */
  palette?: BloomPalette;
  /** How much is drawn. "none" leaves out every drawing, and the layout still works. */
  decoration?: "none" | "minimal" | "balanced" | "expressive";
  /** "painted" has colour in the drawings. "line" is only the ink. */
  artwork?: "painted" | "line";
  /** How large the drawings are. 1 is as designed. */
  artSize?: number;
  /** The font for headings, as in CSS. Load it in your own project. */
  titleFont?: string;
  /** The font for everything else, as in CSS. Leave it out to use your page's. */
  bodyFont?: string;
  /** Makes all the text larger or smaller. 1 is as designed. */
  textSize?: number;
  /** "gentle" keeps movement short and small. "none" stops it. "user" follows the person's own setting. */
  motion?: "user" | "gentle" | "none";
};
export type BloomProps = Omit<BlockProps, "motion"> & BloomLook;

const watch = (change: () => void) => { const query = matchMedia("(prefers-reduced-motion: reduce)"); query.addEventListener("change", change); return () => query.removeEventListener("change", change); };
/** The outer element of a Bloom block, and what it needs to know while drawing. */
export function useBloom(id: string, { palette, decoration = "balanced", artwork = "painted", artSize, titleFont, bodyFont, textSize, motion = "user", ...look }: BloomProps) {
  const reduced = useSyncExternalStore(watch, () => matchMedia("(prefers-reduced-motion: reduce)").matches, () => false), still = reduced || motion === "none";
  const outer = block(id, { ...look, motion: motion === "none" ? "none" : "user" });
  // With a background of their own, the text and buttons go by that, and not by the palette.
  const own = look.paper ? { ...(look.ink ? {} : { "--block-ink": "initial" }), ...(look.primary ? {} : { "--block-primary": "initial" }), "--p-surface": "color-mix(in oklab, var(--b-ink) 4%, var(--b-paper))", "--p-wash": "color-mix(in oklab, var(--b-ink) 9%, var(--b-paper))" } : {};
  const vars = { "--art": artSize, "--text": textSize, "--bloom-display": titleFont, "--bloom-body": bodyFont, ...own };
  return {
    outer: { ...outer, className: `bk-bloom ${outer.className}`, "data-palette": palette, "data-decoration": decoration, "data-artwork": artwork === "line" ? "line" : undefined, "data-gentle": motion === "gentle" || undefined, style: { ...outer.style, ...vars, ...look.style } as CSSProperties },
    /** Whether anything is drawn, and whether there's room for extras. */
    drawn: decoration !== "none", more: decoration === "expressive", less: decoration === "minimal", still, gentle: motion === "gentle",
  };
}

/** Goes to a new number over a little time, and draws nothing in between if nothing changes. */
export function useGrowth(goal: number, seconds: number, still: boolean) {
  const [now, setNow] = useState(goal), at = useRef(goal);
  useEffect(() => {
    if (still || at.current === goal) { at.current = goal; setNow(goal); return; }
    const from = at.current; let frame = 0, start = 0;
    const step = (time: number) => { start ||= time; const t = Math.min(1, (time - start) / (seconds * 1000)); at.current = t < 1 ? from + (goal - from) * (1 - (1 - t) ** 3) : goal; setNow(at.current); if (t < 1) frame = requestAnimationFrame(step); };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [goal, seconds, still]);
  return still ? goal : now;
}

/** True once the element has come into view, and from then on. */
export function useSeen(ref: RefObject<Element | null>, still: boolean) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (still || !ref.current) return;
    const watcher = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setSeen(true); watcher.disconnect(); } }, { rootMargin: "0px 0px -12% 0px" });
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, [ref, still]);
  return seen || still;
}

/** A value your own code can keep, or that the block keeps. With a name in saveAs, it's also kept in this browser, and nowhere else.
 *  What was saved is read after the first draw, because a server can't see it. */
export function useKept<T>({ value, first, onChange, saveAs, check }: { value?: T; first: T; onChange?: (next: T) => void; saveAs?: string; /** Whether something that was saved still has the right shape. */ check?: (saved: unknown) => boolean }) {
  const [own, setOwn] = useState(first), now = value ?? own, latest = useRef({ now, value, onChange, saveAs });
  latest.current = { now, value, onChange, saveAs };
  useEffect(() => {
    if (!saveAs || latest.current.value !== undefined) return;
    try { const saved: unknown = JSON.parse(localStorage.getItem(saveAs) ?? "null"); if (saved !== null && (!check || check(saved))) setOwn(saved as T); } catch { /* Nothing there, or it can't be read. It starts fresh. */ }
  }, [saveAs]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = useCallback((next: T | ((now: T) => T)) => {
    const { now, value, onChange, saveAs } = latest.current, to = typeof next === "function" ? (next as (now: T) => T)(now) : next;
    latest.current.now = to;
    if (value === undefined) setOwn(to);
    if (saveAs) try { localStorage.setItem(saveAs, JSON.stringify(to)); } catch { /* Storage is full or turned off. It still works until the page closes. */ }
    onChange?.(to);
  }, []);
  return [now, set] as const;
}

/* ---------- Days, written like 2027-01-16 ---------- */
export const dayOf = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const shiftDay = (day: string, by: number) => new Date(Date.parse(`${day}T00:00:00Z`) + by * 86_400_000).toISOString().slice(0, 10);
export const sayDay = (day: string, how: Intl.DateTimeFormatOptions, locale = "en-GB") => new Intl.DateTimeFormat(locale, { ...how, timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
/** Today where the person is. A server doesn't know that, so it's empty until the browser says. */
export function useToday(given?: string) {
  const [day, setDay] = useState(given ?? "");
  useEffect(() => { if (given) return setDay(given); const look = () => setDay(dayOf(new Date())); look(); document.addEventListener("visibilitychange", look); return () => document.removeEventListener("visibilitychange", look); }, [given]);
  return given ?? day;
}
let count = 0;
/** An id for something people add. It's only made after a press, never while drawing. */
export const newId = () => `${Date.now().toString(36)}-${(count++).toString(36)}`;
