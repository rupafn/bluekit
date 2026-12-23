import type { Element, Parsed } from "../../design/audit/parse.ts";
import { toHex } from "../../design/audit/color.ts";
import { difference } from "../colours.ts";
import { isObject, type Known, type Module, type Project } from "./evaluate.ts";
import { attribute, readColour, type Styles } from "./styles.ts";
import { isPress, isText } from "./rules.ts";

export type FileInfo = { file: Parsed; module: Module; styles: Styles };
type Place = { file: string; line: number };
type Use = { value: string | number; uses: number; places: Place[]; roles?: string[] };
export type ThemeFile = { file: string; name: string; colours: Record<string, string> };

const SPACE = ["padding", "paddingHorizontal", "paddingVertical", "paddingTop", "paddingBottom", "paddingLeft", "paddingRight", "paddingStart", "paddingEnd", "margin", "marginHorizontal", "marginVertical", "marginTop", "marginBottom", "marginLeft", "marginRight", "marginStart", "marginEnd", "gap", "rowGap", "columnGap"];
class Tally {
  map = new Map<string | number, Use>();
  add(value: string | number, place: Place, role?: string) { const u = this.map.get(value) ?? { value, uses: 0, places: [], ...(role ? { roles: [] } : {}) }; u.uses++; if (u.places.length < 4 && !u.places.some((p) => p.file === place.file && p.line === place.line)) u.places.push(place); if (role && !u.roles!.includes(role)) u.roles!.push(role); this.map.set(value, u); }
  list() { return [...this.map.values()].sort((a, b) => b.uses - a.uses); }
}

/** Files that hold the app's colours: an exported object with four or more of them. */
export function findThemes(project: Project): ThemeFile[] {
  const out: ThemeFile[] = [];
  for (const m of project.modules.values()) for (const name of m.exports.keys()) {
    const v = project.exported(m, name, { os: "ios", scheme: "light" }, 0);
    if (!isObject(v)) continue;
    const colours: Record<string, string> = {}, dig = (o: { [k: string]: Known }, path: string, depth: number) => { for (const [k, x] of Object.entries(o)) if (typeof x === "string" && readColour(x) && /^(#|rgb|hsl)/i.test(x)) colours[path + k] = x; else if (isObject(x) && depth < 3) dig(x, `${path}${k}.`, depth + 1); };
    dig(v, "", 0);
    // A StyleSheet also has colours, but its keys are styles.
    if (Object.keys(colours).length >= 4 && !Object.keys(colours).every((k) => /(color|Color)$/.test(k))) out.push({ file: m.path, name, colours });
  }
  return out;
}
/** Where a hand-written colour is, inside a component or its StyleSheet. */
export function handwritten(info: FileInfo, themes: ThemeFile[]) {
  if (themes.some((t) => t.file === info.module.path)) return [];
  const out: { value: string; line: number; column: number; code: string }[] = [], KEYS = /^(color|backgroundColor|border\w*Color|shadowColor|tintColor|fill|stroke)$/;
  const visit = (n: any) => {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) { n.forEach(visit); return; }
    if (typeof n.type !== "string") return;
    const key = n.type === "ObjectProperty" ? (n.key.name ?? n.key.value) : n.type === "JSXAttribute" ? n.name.name : null, v = n.type === "ObjectProperty" ? n.value : n.type === "JSXAttribute" ? (n.value?.type === "JSXExpressionContainer" ? n.value.expression : n.value) : null;
    if (key && KEYS.test(key) && v?.type === "StringLiteral" && /^(#|rgb|hsl)/i.test(v.value) && readColour(v.value)) out.push({ value: v.value, line: v.loc.start.line, column: v.loc.start.column + 1, code: info.module.source.slice(n.start, n.end).slice(0, 100) });
    for (const k of Object.keys(n)) if (!["loc", "leadingComments", "trailingComments", "innerComments", "extra", "tokens"].includes(k)) visit(n[k]);
  };
  visit(info.module.ast);
  return out;
}
const TERMS: [string, RegExp, RegExp][] = [["Log in and Sign in", /\blog ?in\b/i, /\bsign ?in\b/i], ["Delete and Remove", /\bdelete\b/i, /\bremove\b/i], ["Edit and Change", /\bedit\b/i, /\bchange\b/i], ["Settings and Preferences", /\bsettings\b/i, /\bpreferences\b/i], ["Done and Finished", /^done$/i, /^finish(ed)?$/i], ["Cancel and Dismiss", /^cancel$/i, /^dismiss$/i], ["Goals and Tasks", /\bgoals?\b/i, /\btasks?\b/i]];

/** What the whole app uses, counted from the code. */
export function measure(infos: FileInfo[]) {
  const colour = new Tally(), family = new Tally(), sizes = new Tally(), weights = new Tally(), space = new Tally(), radius = new Tally(), shadows = new Tally(), icons = new Tally(), navigation = new Tally(), motion = new Tally(), surfaces = new Tally(), buttons = new Tally(), inputs = new Tally();
  const words = new Map<string, Place>(), components = new Map<string, Place[]>();
  let texts = 0, bold = 0, centred = 0, round = 0, corners = 0, sideways = 0;
  for (const { file, styles } of infos) {
    const at = (el: Element): Place => ({ file: file.path, line: el.line });
    for (const [, from] of file.imports) {
      if (/^@expo\/vector-icons/.test(from)) continue;
      const f = from.match(/^(lucide-react-native|phosphor-react-native|expo-symbols|react-native-heroicons|react-native-vector-icons\/\w+|@react-native-vector-icons\/[\w-]+)/)?.[1]; if (f) icons.add(f, { file: file.path, line: 1 });
      const n = from.match(/^(expo-router(?:\/[\w-]+)?|@react-navigation\/[\w-]+|@gorhom\/bottom-sheet)$/)?.[1]; if (n) navigation.add(n, { file: file.path, line: 1 });
      const mo = from.match(/^(react-native-reanimated|moti|lottie-react-native|@shopify\/react-native-skia)$/)?.[1]; if (mo) motion.add(mo, { file: file.path, line: 1 });
    }
    if (/from ["']@expo\/vector-icons/.test(file.source)) for (const el of file.elements) if (el.from?.startsWith("@expo/vector-icons")) icons.add(`${el.name} (Expo)`, at(el));
    if (/\bAnimated\.(timing|spring|loop)\(/.test(file.source) && !file.imports.has("useAnimatedStyle")) motion.add("Animated", { file: file.path, line: 1 });
    for (const c of file.components) components.set(c.name, [...(components.get(c.name) ?? []), { file: file.path, line: c.line }]);
    for (const el of file.elements) {
      const s = styles.of(el).values, hex = (k: string) => { const c = readColour(s.get(k)); return c && c.alpha === 1 ? toHex(c.rgb).toUpperCase() : null; };
      for (const [k, role] of [["color", "text"], ["backgroundColor", "background"], ["borderColor", "border"], ["borderBottomColor", "border"], ["borderTopColor", "border"]] as const) { const h = hex(k); if (h) colour.add(h, at(el), role); }
      for (const k of SPACE) { const v = s.get(k); if (typeof v === "number" && v > 0) space.add(v, at(el)); if (/Left$|Right$/.test(k) && typeof v === "number" && v) sideways++; }
      const r = s.get("borderRadius"); if (typeof r === "number" && r > 0) { const w = s.get("width"), h = s.get("height"), circle = typeof w === "number" && w === h && r >= w / 2; if (!circle) { radius.add(r, at(el)); corners++; if (r >= 20) round++; } }
      if (s.has("shadowRadius") || s.has("elevation")) shadows.add(`radius ${typeof s.get("shadowRadius") === "number" ? s.get("shadowRadius") : "none"}, elevation ${typeof s.get("elevation") === "number" ? s.get("elevation") : "none"}`, at(el));
      if (isText(el)) {
        const f = s.get("fontFamily"), z = s.get("fontSize"), w = s.get("fontWeight");
        texts++; if (typeof f === "string") family.add(f.split(/[-_]/)[0], at(el)); if (typeof z === "number") sizes.add(z, at(el)); if (typeof w === "string" || typeof w === "number") weights.add(String(w), at(el));
        if (/^(bold|[6-9]00)$/.test(String(w ?? ""))) bold++; if (s.get("textAlign") === "center") centred++;
        if (el.text) words.set(el.text, at(el));
      }
      for (const a of ["title", "label", "accessibilityLabel"]) { const v = el.attrs.get(a); if (v?.kind === "text" && v.value) words.set(v.value, at(el)); }
      const look = () => { const bg = hex("backgroundColor") ?? (s.has("backgroundColor") ? "varies" : "none"), rr = s.get("borderRadius"), h = s.get("height") ?? s.get("minHeight"); return `background ${bg}, corners ${typeof rr === "number" ? rr : 0}, ${typeof h === "number" ? `height ${h}` : "height from padding"}`; };
      if (isPress(el) && el.children.some(isText) && (s.has("backgroundColor") || s.has("borderWidth")) && !el.inLoop) buttons.add(look(), at(el));
      if (el.name === "TextInput") inputs.add(look(), at(el));
      if (/^(Animated\.)?View$/.test(el.name) && typeof r === "number" && s.has("backgroundColor") && !isPress(el)) surfaces.add(look(), at(el));
      if (attribute(el, "entering") && !el.inLoop) motion.add("Elements that animate in", at(el));
    }
  }
  const terms = TERMS.flatMap(([pair, a, b]) => { const x = [...words].find(([w]) => a.test(w)), y = [...words].find(([w]) => b.test(w)); return x && y ? [{ pair, places: [{ words: x[0], ...x[1] }, { words: y[0], ...y[1] }] }] : []; });
  const colours = colour.list(), near: { colours: string[]; places: Place[] }[] = [], done = new Set<string>();
  for (const a of colours) { if (done.has(String(a.value))) continue; const same = colours.filter((b) => b !== a && !done.has(String(b.value)) && a.roles!.some((x) => b.roles!.includes(x)) && difference(readColour(String(a.value))!.rgb, readColour(String(b.value))!.rgb) < 0.022); if (same.length) { [a, ...same].forEach((x) => done.add(String(x.value))); near.push({ colours: [a, ...same].map((x) => String(x.value)), places: [a, ...same].flatMap((x) => x.places.slice(0, 1)) }); } }
  return { colours, nearColours: near, families: family.list(), sizes: sizes.list(), weights: weights.list(), spacing: space.list(), radii: radius.list(), shadows: shadows.list(), icons: icons.list(), navigation: navigation.list(), motion: motion.list(), surfaces: surfaces.list(), buttons: buttons.list(), inputs: inputs.list(), terms, twice: [...components].filter(([, p]) => new Set(p.map((x) => x.file)).size > 1).map(([name, places]) => ({ name, places })), counts: { texts, bold, centred, round, corners, sideways } };
}
export type Measured = ReturnType<typeof measure>;
