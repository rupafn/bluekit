import type { Element } from "../../design/audit/parse.ts";
import type { Node } from "../../design/audit/parse.ts";
import { tailwindColor } from "../../design/audit/tailwind.ts";
import type { Rgb } from "../../design/audit/color.ts";
import { Choice, Func, isObject, Unknown, type Known, type Mode, type Module, type Project, type Scope } from "./evaluate.ts";

/** One style, flattened. `open` is set if something in it couldn't be read, so a missing key means nothing. */
export type Style = { values: Map<string, Known>; open: string | null; literal: Set<string> };

const NAMED: Record<string, Rgb> = { white: [255, 255, 255], black: [0, 0, 0], red: [255, 0, 0], green: [0, 128, 0], blue: [0, 0, 255], gray: [128, 128, 128], grey: [128, 128, 128], silver: [192, 192, 192], yellow: [255, 255, 0], orange: [255, 165, 0], purple: [128, 0, 128], pink: [255, 192, 203], navy: [0, 0, 128], teal: [0, 128, 128], lightgray: [211, 211, 211], lightgrey: [211, 211, 211], darkgray: [169, 169, 169], darkgrey: [169, 169, 169], dimgray: [105, 105, 105], dimgrey: [105, 105, 105], whitesmoke: [245, 245, 245], tomato: [255, 99, 71], transparent: [0, 0, 0] };
/** Colours as React Native writes them, with how much shows through. */
export function readColour(v: Known | undefined): { rgb: Rgb; alpha: number } | null {
  if (typeof v !== "string") return null;
  const s = v.trim().toLowerCase();
  if (s === "transparent") return { rgb: [0, 0, 0], alpha: 0 };
  if (NAMED[s]) return { rgb: NAMED[s], alpha: 1 };
  let m = s.match(/^#([\da-f]{3,8})$/);
  if (m) { let h = m[1]; if (h.length < 5) h = [...h].map((c) => c + c).join(""); if (h.length !== 6 && h.length !== 8) return null; const n = [0, 2, 4, 6].map((i) => parseInt(h.slice(i, i + 2), 16)); return { rgb: [n[0], n[1], n[2]], alpha: h.length === 8 ? n[3] / 255 : 1 }; }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/);
  if (m) return { rgb: [Number(m[1]), Number(m[2]), Number(m[3])], alpha: m[4] ? Number(m[4]) / (m[5] ? 100 : 1) : 1 };
  m = s.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/);
  if (m) { const h = Number(m[1]) / 30, sat = Number(m[2]) / 100, l = Number(m[3]) / 100, a = sat * Math.min(l, 1 - l), f = (n: number) => { const k = (n + h) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return { rgb: [f(0), f(8), f(4)], alpha: m[4] ? Number(m[4]) / (m[5] ? 100 : 1) : 1 }; }
  return null;
}
export const over = (top: { rgb: Rgb; alpha: number }, under: Rgb): Rgb => top.rgb.map((n, i) => Math.round(n * top.alpha + under[i] * (1 - top.alpha))) as Rgb;

function flatten(v: Known, out: Style) {
  if (v === null || v === false || v === true || v === "" || v === 0) return;
  if (Array.isArray(v)) { for (const x of v) flatten(x, out); return; }
  if (v instanceof Unknown) { out.open ??= v.code; return; }
  if (v instanceof Func) { out.open ??= "a function"; return; }
  if (v instanceof Choice) {
    const a: Style = { values: new Map(), open: null, literal: new Set() }, b: Style = { values: new Map(), open: null, literal: new Set() };
    flatten(v.yes, a); flatten(v.no, b); out.open ??= a.open ?? b.open;
    for (const k of new Set([...a.values.keys(), ...b.values.keys()])) { const now = out.values.get(k), yes = a.values.get(k) ?? now, no = b.values.get(k) ?? now; out.values.set(k, yes === no && yes !== undefined ? yes : new Choice(v.test, yes ?? new Unknown(k), no ?? new Unknown(k))); }
    return;
  }
  if (isObject(v)) for (const [k, x] of Object.entries(v)) { if (k.startsWith("...")) flatten(x, out); else out.values.set(k, x); }
}

/* ---------- NativeWind ---------- */
const UNIT: Record<string, string[]> = { p: ["padding"], px: ["paddingHorizontal"], py: ["paddingVertical"], pt: ["paddingTop"], pb: ["paddingBottom"], pl: ["paddingLeft"], pr: ["paddingRight"], m: ["margin"], mx: ["marginHorizontal"], my: ["marginVertical"], mt: ["marginTop"], mb: ["marginBottom"], ml: ["marginLeft"], mr: ["marginRight"], gap: ["gap"], h: ["height"], w: ["width"], size: ["width", "height"], "min-h": ["minHeight"], "min-w": ["minWidth"], top: ["top"], bottom: ["bottom"], left: ["left"], right: ["right"] };
const TEXT: Record<string, [number, number]> = { xs: [12, 16], sm: [14, 20], base: [16, 24], lg: [18, 28], xl: [20, 28], "2xl": [24, 32], "3xl": [30, 36], "4xl": [36, 40], "5xl": [48, 48] };
const ROUND: Record<string, number> = { none: 0, sm: 2, "": 4, md: 6, lg: 8, xl: 12, "2xl": 16, "3xl": 24, full: 9999 };
const WEIGHT: Record<string, string> = { thin: "100", light: "300", normal: "400", medium: "500", semibold: "600", bold: "700", extrabold: "800", black: "900" };
/** Reads the usual classes at their default sizes. A changed Tailwind config isn't read. */
export function classStyle(classes: string[], mode: Mode): Map<string, Known> {
  const out = new Map<string, Known>();
  for (let c of classes) {
    const parts = c.split(":"); c = parts.pop()!;
    if (parts.some((p) => !(p === mode.os || (p === "dark" && mode.scheme === "dark")))) continue;
    const m = c.match(/^(-?)([a-z]+(?:-[wh])?)-(.+)$/), n = (v: string) => (/^\[[\d.]+(px)?\]$/.test(v) ? parseFloat(v.slice(1)) : /^[\d.]+$/.test(v) ? parseFloat(v) * 4 : v === "px" ? 1 : null);
    if (c === "absolute") out.set("position", "absolute");
    else if (c === "uppercase") out.set("textTransform", "uppercase");
    else if (c === "border") out.set("borderWidth", 1);
    else if (/^rounded(-|$)/.test(c)) { const r = c.slice(8), v = ROUND[r] ?? n(r); if (v !== null && v !== undefined) out.set("borderRadius", v); }
    else if (/^shadow(-|$)/.test(c) && c !== "shadow-none") out.set("shadowRadius", { sm: 2, "": 3, md: 6, lg: 15, xl: 25, "2xl": 50 }[c.slice(7)] ?? 3);
    else if (!m) continue;
    else if (m[2] === "text") { const v = m[3]; if (TEXT[v]) { out.set("fontSize", TEXT[v][0]); out.set("lineHeight", TEXT[v][1]); } else if (/^\[[\d.]+(px)?\]$/.test(v)) out.set("fontSize", parseFloat(v.slice(1))); else if (/^(left|center|right)$/.test(v)) out.set("textAlign", v); else { const hex = tailwindColor(v) ?? v.match(/^\[(#[\da-fA-F]{3,8})\]$/)?.[1]; out.set("color", hex ?? new Unknown(c)); } }
    else if (m[2] === "bg") out.set("backgroundColor", tailwindColor(m[3]) ?? m[3].match(/^\[(#[\da-fA-F]{3,8})\]$/)?.[1] ?? (m[3] === "transparent" ? "transparent" : new Unknown(c)));
    else if (m[2] === "font" && WEIGHT[m[3]]) out.set("fontWeight", WEIGHT[m[3]]);
    else if (UNIT[m[2]]) { const v = n(m[3]); if (v !== null) for (const k of UNIT[m[2]]) out.set(k, m[1] ? -v : v); }
  }
  return out;
}

export class Styles {
  private scopes = new Map<Element, Scope>();
  private cache = new Map<string, Style>();
  private ids = new Map<Element, number>();
  private project: Project; private module: Module; mode: Mode;
  constructor(project: Project, module: Module, mode: Mode) { this.project = project; this.module = module; this.mode = mode; }
  scope(el: Element) { let s = this.scopes.get(el); if (!s) this.scopes.set(el, (s = this.project.scopeAt(this.module, el.node))); return s; }
  /** The value of any prop, or undefined if it isn't there. */
  prop(el: Element, name: string): Known | undefined {
    const a = attribute(el, name);
    if (!a) return undefined;
    return a.value ? this.project.read(a.value, this.scope(el), this.mode) : true;
  }
  of(el: Element, prop = "style"): Style {
    const id = this.ids.get(el) ?? this.ids.size, key = `${id}:${prop}`; this.ids.set(el, id);
    const have = this.cache.get(key); if (have) return have;
    const out: Style = { values: new Map(), open: null, literal: new Set() };
    if (prop === "style" && el.classes.length) for (const [k, v] of classStyle(el.classes, this.mode)) out.values.set(k, v);
    if (prop === "style" && el.dynamicClasses) out.open = "className";
    let node: Node | null = attribute(el, prop)?.value ?? null;
    if (node?.type === "JSXExpressionContainer") node = node.expression;
    if (node) {
      const scope = this.scope(el);
      let v: Known;
      // style={({ pressed }) => …}: the look while nobody is pressing.
      if (node.type === "ArrowFunctionExpression" || node.type === "FunctionExpression") {
        const inner: Scope = { names: new Map([["pressed", { value: false }], ["hovered", { value: false }], ["focused", { value: false }]]), parent: scope, module: this.module };
        if (node.params[0]?.type === "Identifier") inner.names.set(node.params[0].name, { value: { pressed: false } });
        const body = node.body.type === "BlockStatement" ? (node.body.body as Node[]).find((s) => s.type === "ReturnStatement")?.argument : node.body;
        if (node.body.type === "BlockStatement") for (const s of node.body.body as Node[]) this.project.declare(s, inner);
        v = this.project.read(body, inner, this.mode);
      } else v = this.project.read(node, scope, this.mode);
      flatten(v, out);
    }
    if (el.spread && prop === "style") out.open ??= "{...props}";
    this.cache.set(key, out);
    return out;
  }
  number(el: Element, ...keys: string[]): number | null { const s = this.of(el); for (const k of keys) { const v = s.values.get(k); if (typeof v === "number") return v; } return null; }
}
export function attribute(el: Element, name: string): Node | undefined {
  return ((el.node.openingElement?.attributes ?? []) as Node[]).find((a) => a.type === "JSXAttribute" && a.name.name === name);
}
