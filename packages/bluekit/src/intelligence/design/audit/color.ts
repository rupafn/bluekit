import { tailwindColor } from "./tailwind.ts";

export type Rgb = [number, number, number];
const NAMED: Record<string, string> = { white: "#ffffff", black: "#000000", red: "#ff0000", green: "#008000", blue: "#0000ff", gray: "#808080", grey: "#808080", silver: "#c0c0c0", navy: "#000080", yellow: "#ffff00", orange: "#ffa500", purple: "#800080" };

/** Reads hex, rgb() and a few names. Returns null for anything see-through or unknown, because we can't tell what's behind it. */
export function toRgb(value: string): Rgb | null {
  const v = (NAMED[value.trim().toLowerCase()] ?? value).trim().toLowerCase();
  let m = v.match(/^#([\da-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
    if (h.length !== 6 && h.length !== 8) return null;
    if (h.length === 8 && h.slice(6) !== "ff") return null;
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
  }
  m = v.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
  if (m) return m[4] && m[4] !== "1" && m[4] !== "100%" ? null : [Number(m[1]), Number(m[2]), Number(m[3])];
  return null;
}
export const toHex = (rgb: Rgb) => "#" + rgb.map((n) => n.toString(16).padStart(2, "0")).join("");
function luminance([r, g, b]: Rgb) {
  const [x, y, z] = [r, g, b].map((n) => { const s = n / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * x + 0.7152 * y + 0.0722 * z;
}
/** The WCAG contrast ratio, from 1 to 21. */
export function contrast(a: Rgb, b: Rgb) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Resolves var(--x), with a limit in case two variables point at each other. */
export function resolveVar(value: string, vars: Map<string, string>, depth = 0): string | null {
  const m = value.trim().match(/^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/);
  if (!m) return value.trim();
  if (depth > 5) return null;
  const found = vars.get(m[1]) ?? m[2];
  return found ? resolveVar(found, vars, depth + 1) : null;
}
/** The colour in a Tailwind class such as text-gray-400 or bg-[#fff]. */
export function classColor(cls: string, prefix: "text" | "bg", vars: Map<string, string>): { value: string | null; themed: boolean } | null {
  if (!cls.startsWith(`${prefix}-`)) return null;
  const rest = cls.slice(prefix.length + 1);
  const custom = rest.match(/^\[(.+)\]$/)?.[1] ?? rest.match(/^\((--.+)\)$/)?.[1]?.replace(/^(.+)$/, "var($1)");
  if (custom) {
    const value = resolveVar(custom.replace(/^color:/, ""), vars);
    // text-[14px] is a size and not a colour.
    if (prefix === "text" && value && !toRgb(value) && /^[\d.]/.test(value)) return null;
    return { value: value && toRgb(value) ? value : null, themed: false };
  }
  const own = vars.get(`--color-${rest}`) ?? vars.get(`--${rest}`);
  if (own) { const value = resolveVar(own, vars); return { value: value && toRgb(value) ? value : null, themed: false }; }
  const known = tailwindColor(rest);
  if (known) return { value: known, themed: true };
  // text-primary/50, text-muted-foreground: a colour we don't know. text-sm, text-center: not a colour.
  if (prefix === "text" && /^(xs|sm|base|lg|\d?xl|left|center|right|justify|start|end|wrap|nowrap|balance|pretty|ellipsis|clip)$/.test(rest)) return null;
  if (prefix === "bg" && /^(fixed|local|scroll|clip-|origin-|repeat|no-repeat|cover|contain|auto|center|top|bottom|left|right)/.test(rest)) return null;
  return { value: null, themed: false };
}
