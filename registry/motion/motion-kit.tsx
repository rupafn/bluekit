"use client";

// Shared by BlueKit's animations. It needs only React. Every animation that uses it also brings this file.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode, type RefObject } from "react";

/** Options every animation has. */
export type MotionProps = {
  className?: string;
  style?: CSSProperties;
  /** Shows the finished state, with no movement. */
  disabled?: boolean;
  /** "user" follows the person's own setting. "always" keeps things still for everyone. */
  reducedMotion?: "user" | "always" | "never";
  /** Freezes the movement where it is. */
  paused?: boolean;
};
export type Easing = "smooth" | "gentle" | "sharp" | "overshoot" | "linear" | (string & {});
export type Trigger = "view" | "mount" | "hover" | "click";
/** Options for animations that play once. */
export type TimingProps = {
  /** Seconds. */
  duration?: number;
  /** Seconds to wait first. */
  delay?: number;
  /** A name, or any CSS timing function. */
  easing?: Easing;
  /** What starts it. */
  trigger?: Trigger;
  /** Runs when the movement starts. */
  onAnimationStart?: () => void;
  /** Runs when everything has arrived. */
  onAnimationComplete?: () => void;
};

const CURVES: Record<string, string> = { smooth: "cubic-bezier(0.22, 1, 0.36, 1)", gentle: "cubic-bezier(0.4, 0, 0.2, 1)", sharp: "cubic-bezier(0.7, 0, 0.1, 1)", overshoot: "cubic-bezier(0.3, 1.35, 0.5, 1)", linear: "linear" };
export const curve = (easing: Easing) => CURVES[easing] ?? easing;
export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const mix = (from: number, to: number, part: number) => from + (to - from) * part;
/** Slows down at both ends. */
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Read out by screen readers, but not shown. The moving copy is hidden from them. */
export const readOnly: CSSProperties = { position: "absolute", width: 1, height: 1, margin: -1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" };
/** Splits text into what people see as letters, so 👩‍🚀 and é stay whole. */
export const letters = (text: string) => ("Segmenter" in Intl ? Array.from(new Intl.Segmenter().segment(text), (s) => s.segment) : Array.from(text));
/** Splits text into words or letters. Letters stay inside their words, so lines break in the right places. */
export function pieces(text: string, by: "letter" | "word", show: (piece: string, index: number) => ReactNode): ReactNode[] {
  let index = 0;
  return text.split(/(\s+)/).filter(Boolean).map((word, w) => (/^\s+$/.test(word) ? " " : by === "word" ? show(word, index++) : <span key={`w${w}`} style={{ display: "inline-block", whiteSpace: "nowrap" }}>{letters(word).map((letter) => show(letter, index++))}</span>));
}

const REDUCE = "(prefers-reduced-motion: reduce)";
const watch = (run: () => void) => { const query = matchMedia(REDUCE); query.addEventListener("change", run); return () => query.removeEventListener("change", run); };
/** True when the animation shouldn't move. */
export function useStill({ disabled, reducedMotion = "user" }: Pick<MotionProps, "disabled" | "reducedMotion">) {
  const reduce = useSyncExternalStore(watch, () => matchMedia(REDUCE).matches, () => false);
  return Boolean(disabled) || reducedMotion === "always" || (reducedMotion === "user" && reduce);
}

/** Keeps the newest function without starting effects again. */
export function useLatest<T>(value: T) {
  const box = useRef(value);
  useEffect(() => { box.current = value; });
  return box;
}

/** True while the element is on screen and the tab is open. */
export function useActive(ref: RefObject<Element | null>, on = true, margin = "80px") {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || !on) return;
    let near = false;
    const update = () => setSeen(near && !document.hidden);
    const watcher = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; update(); }, { rootMargin: margin });
    watcher.observe(node);
    document.addEventListener("visibilitychange", update);
    return () => { watcher.disconnect(); document.removeEventListener("visibilitychange", update); setSeen(false); };
  }, [ref, on, margin]);
  return on && seen;
}

/** Stops at the same moment React takes the element away, so no last frame looks for it. */
const useAtOnce = typeof window === "undefined" ? useEffect : useLayoutEffect;
/** Runs once a frame while on is true. time and step are in seconds, and step never jumps after a pause. Return false to stop. */
export function useFrame(run: (time: number, step: number) => void | false, on: boolean) {
  const latest = useLatest(run);
  const time = useRef(0);
  useAtOnce(() => {
    if (!on) return;
    let frame = 0, last = 0;
    const tick = (now: number) => {
      const step = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      last = now;
      time.current += step;
      if (latest.current(time.current, step) !== false) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [on, latest]);
}

/** Starts an animation that plays once. The state goes "waiting", "playing", "done". With hover and click it starts as "idle", which looks finished. */
export function useEntrance(ref: RefObject<Element | null>, { trigger = "view", still, delay = 0, length, paused, onAnimationStart, onAnimationComplete }: { trigger?: Trigger; still: boolean; delay?: number; /** Seconds until the last piece has arrived. */ length: number; paused?: boolean } & Pick<TimingProps, "onAnimationStart" | "onAnimationComplete">) {
  const [state, setState] = useState<"idle" | "waiting" | "playing" | "done">(trigger === "hover" || trigger === "click" ? "idle" : "waiting");
  const start = useLatest(onAnimationStart), complete = useLatest(onAnimationComplete);
  const play = useCallback(() => setState((now) => (now === "playing" ? now : "playing")), []);
  useEffect(() => {
    const node = ref.current;
    if (!node || still) return;
    if (trigger === "mount") { const frame = requestAnimationFrame(() => requestAnimationFrame(play)); return () => cancelAnimationFrame(frame); }
    if (trigger === "view") {
      const watcher = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { watcher.disconnect(); play(); } }, { threshold: 0.25 });
      watcher.observe(node);
      return () => watcher.disconnect();
    }
    const event = trigger === "hover" ? "pointerenter" : "click";
    const again = () => { setState("idle"); requestAnimationFrame(() => requestAnimationFrame(play)); };
    node.addEventListener(event, again);
    return () => node.removeEventListener(event, again);
  }, [ref, trigger, still, play]);
  // Counts only the time that isn't paused.
  const left = useRef(0);
  useEffect(() => { if (state === "waiting" || state === "idle") left.current = 0; if (state === "playing") start.current?.(); }, [state, start]);
  useFrame((_, step) => {
    left.current += step;
    if (left.current < delay + length) return;
    setState("done"); complete.current?.();
    return false;
  }, state === "playing" && !paused && !still);
  return still ? "done" : state;
}

export type Spring = { value: number; speed: number };
export const spring = (value = 0): Spring => ({ value, speed: 0 });
/** Moves a spring one step. Small steps keep it steady on slow screens. Returns true while it's still moving. */
export function pull(s: Spring, target: number, stiffness: number, damping: number, step: number) {
  for (let left = step; left > 0; left -= 1 / 120) {
    const t = Math.min(left, 1 / 120);
    s.speed += ((target - s.value) * stiffness - s.speed * damping) * t;
    s.value += s.speed * t;
  }
  if (Math.abs(target - s.value) < 0.001 && Math.abs(s.speed) < 0.01) { s.value = target; s.speed = 0; return false; }
  return true;
}

/** Loads a picture. Fails with a clear message, so there can be a fallback. */
export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    if (/^https?:/.test(src)) image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Couldn't load ${src.slice(0, 80)}`));
    image.src = src;
  });
}

/** Draws an element's words onto a canvas in the same place, font and colour. */
export function paintWords(context: CanvasRenderingContext2D, node: Element, colour?: string) {
  const box = node.getBoundingClientRect(), scale = node instanceof HTMLElement && node.offsetWidth ? box.width / node.offsetWidth || 1 : 1;
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), range = document.createRange();
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    const style = getComputedStyle(text.parentElement!);
    context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    if ("letterSpacing" in context) context.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    context.fillStyle = colour ?? style.color;
    context.textBaseline = "alphabetic";
    for (const word of (text.textContent ?? "").matchAll(/\S+/g)) {
      range.setStart(text, word.index); range.setEnd(text, word.index + word[0].length);
      const at = range.getBoundingClientRect(), size = context.measureText(word[0]);
      const rise = size.fontBoundingBoxAscent, fall = size.fontBoundingBoxDescent, height = at.height / scale;
      context.fillText(word[0], (at.left - box.left) / scale, (at.top - box.top) / scale + (height - rise - fall) / 2 + rise);
    }
  }
}

/** Pictures and text, drawn onto a canvas of any size. Pictures keep their shape. */
export function drawFitted(context: CanvasRenderingContext2D, image: CanvasImageSource & { width: number; height: number }, width: number, height: number, fit: "cover" | "contain" = "cover") {
  const w = image instanceof HTMLImageElement ? image.naturalWidth || 300 : image.width, h = image instanceof HTMLImageElement ? image.naturalHeight || 150 : image.height;
  const scale = fit === "cover" ? Math.max(width / w, height / h) : Math.min(width / w, height / h);
  context.drawImage(image, (width - w * scale) / 2, (height - h * scale) / 2, w * scale, h * scale);
}

/** Calls run with the size in CSS pixels, now and whenever it changes. */
export function useSize(ref: RefObject<HTMLElement | null>, run: (width: number, height: number) => void, on = true, /** Runs again when this changes. */ key = "") {
  const latest = useLatest(run);
  useEffect(() => {
    const node = ref.current;
    if (!node || !on) return;
    const watcher = new ResizeObserver(() => { if (node.offsetWidth && node.offsetHeight) latest.current(node.offsetWidth, node.offsetHeight); });
    watcher.observe(node);
    return () => watcher.disconnect();
  }, [ref, on, latest, key]);
}
/** The colour of the text, kept up to date when the page changes, such as in dark mode. Words on a canvas can't do that by themselves. */
export function useInk(ref: RefObject<Element | null>, on = true) {
  const [ink, setInk] = useState("");
  useEffect(() => {
    if (!on) return;
    let later = 0;
    const read = () => { if (ref.current) setInk(getComputedStyle(ref.current).color); };
    // Reads it once more at the end, in case the colour fades from one to the other.
    const soon = () => { clearTimeout(later); requestAnimationFrame(read); later = window.setTimeout(read, 450); };
    const watcher = new MutationObserver(soon), dark = matchMedia("(prefers-color-scheme: dark)");
    for (let node = ref.current?.parentElement; node; node = node.parentElement) watcher.observe(node, { attributes: true });
    dark.addEventListener("change", soon);
    read();
    return () => { clearTimeout(later); watcher.disconnect(); dark.removeEventListener("change", soon); };
  }, [ref, on]);
  return ink;
}
/** Sharp on good screens, without making slow ones draw four times the pixels. */
export const density = (most = 2) => Math.min(typeof devicePixelRatio === "number" ? devicePixelRatio : 1, (navigator.hardwareConcurrency ?? 4) < 4 ? 1 : most);

/** Fewer particles where there are few processor cores, so they still move smoothly. */
export const afford = (count: number) => Math.round((navigator.hardwareConcurrency ?? 4) < 4 ? count * 0.6 : count);

/** The nearest box that scrolls, or null for the page. */
const scroller = (node: Element) => {
  for (let at = node.parentElement; at && at !== document.body && at !== document.documentElement; at = at.parentElement) if (/auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  return null;
};
export type View = { /** From the top of what you can see to the top of the element. */ top: number; height: number; /** How tall the visible area is. */ view: number };
/** Tells you where an element is while the page scrolls. It reads the page at most once a frame. */
export function useScroll(ref: RefObject<HTMLElement | null>, run: (at: View) => void, on: boolean) {
  const latest = useLatest(run);
  useAtOnce(() => {
    const node = ref.current;
    if (!node || !on) return;
    const box = scroller(node);
    let frame = 0;
    const read = () => { frame = 0; if (!node.isConnected) return; const at = node.getBoundingClientRect(); latest.current({ top: at.top - (box?.getBoundingClientRect().top ?? 0), height: at.height, view: box?.clientHeight ?? innerHeight }); };
    const ask = () => { if (!frame) frame = requestAnimationFrame(read); };
    const target = box ?? window;
    target.addEventListener("scroll", ask, { passive: true }); window.addEventListener("resize", ask);
    read();
    return () => { cancelAnimationFrame(frame); target.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, [ref, on, latest]);
}
