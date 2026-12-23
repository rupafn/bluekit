import { contrast, toHex, toRgb, type Rgb } from "../design/audit/color.ts";
import { g } from "./guides.ts";
const c = g("colour");

export const colourGuides = [
  c("colour-roles", "Name colours after their jobs", "text, surface, primary and danger, not grey900 and blue500.", "A dark mode or a new brand then changes one file.", "c code", { rules: ["loose-colours", "token-drift"], tags: "token semantic role theme name" }),
  c("one-accent", "One accent for what can be tapped", "Use it for the main button, links and what's selected. Keep it away from decoration.", "People learn that this colour does something.", "c code", { rules: ["loose-colours"], tags: "accent primary action link" }),
  c("real-pairs", "Check the pairs you really use", "Measure each text colour on each background it appears on, in light and in dark.", "A colour has no contrast by itself.", "s code", { refs: ["wcag-22", "apple-accessibility", "android-accessibility"], rules: ["contrast"], tags: "contrast pair background" }),
  c("dark-mode", "Dark mode is its own design", "Use a dark grey that isn't black, lighten the accents and lower their saturation, and show height with lighter surfaces.", "Inverted colours vibrate, and shadows can't be seen on black.", "c device", { rn: "useColorScheme picks the theme.", tags: "dark mode night surface" }),
  c("status-words", "Status needs more than a colour", "Give success, warning and error an icon or a word too.", "Red and green are the pair that people most often can't tell apart.", "s code", { refs: ["wcag-22", "apple-accessibility"], tags: "error success warning colour blind status" }),
  c("overdue", "Late isn't an emergency", "Use quiet text for things that are late, and red for things that are lost or broken.", "A list full of red makes people close the app.", "h people", { tags: "overdue red late warning calm" }),
  c("no-colour-myths", "Colours don't have fixed meanings", "Choose from the subject, the brand and the contrast. Don't promise that blue builds trust.", "What a colour means depends on the culture and the setting. We don't make claims that we can't support.", "c people", { tags: "psychology meaning culture blue" }),
];

/* ---------- Colour maths ---------- */

type Lch = { l: number; c: number; h: number };
const line = (n: number) => { const s = n / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const curve = (n: number) => (n <= 0.0031308 ? 12.92 * n : 1.055 * n ** (1 / 2.4) - 0.055) * 255;
export function toLch(rgb: Rgb): Lch {
  const [r, gr, b] = rgb.map(line);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * gr + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * gr + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * gr + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(A, B), h: (Math.atan2(B, A) * 180) / Math.PI + (Math.atan2(B, A) < 0 ? 360 : 0) };
}
const raw = ({ l, c, h }: Lch) => {
  const a = c * Math.cos((h * Math.PI) / 180), b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3, M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3, S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.7076147010 * S];
};
/** Lowers the saturation until a screen can show it. */
export function fromLch(lch: Lch): Rgb {
  let { c } = lch;
  const l = Math.min(1, Math.max(0, lch.l));
  for (; c > 0; c -= 0.004) if (raw({ ...lch, l, c }).every((n) => n >= -0.0005 && n <= 1.0005)) break;
  return raw({ l, c: Math.max(0, c), h: lch.h }).map((n) => Math.round(Math.min(255, Math.max(0, curve(Math.min(1, Math.max(0, n))))))) as Rgb;
}
const hex = (lch: Lch) => toHex(fromLch(lch)).toUpperCase();
export const ratio = (a: string, b: string) => contrast(toRgb(a)!, toRgb(b)!);
export const difference = (a: Rgb, b: Rgb) => { const x = toLch(a), y = toLch(b), r = (d: number) => (d * Math.PI) / 180; return Math.hypot(x.l - y.l, x.c * Math.cos(r(x.h)) - y.c * Math.cos(r(y.h)), x.c * Math.sin(r(x.h)) - y.c * Math.sin(r(y.h))); };

/** Machado, Oliveira and Fernandes (2009), full strength. An approximation of what people see. */
const SIM: Record<"protan" | "deutan" | "tritan", number[]> = {
  protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
};
export const simulate = (rgb: Rgb, kind: keyof typeof SIM): Rgb => { const v = rgb.map(line), m = SIM[kind]; return [0, 3, 6].map((i) => Math.round(Math.min(255, Math.max(0, curve(Math.min(1, Math.max(0, m[i] * v[0] + m[i + 1] * v[1] + m[i + 2] * v[2]))))))) as Rgb; };

/* ---------- Palettes ---------- */

export const SCHEMES = {
  monochromatic: "One colour in several strengths. The calmest, and the hardest to get wrong.",
  analogous: "Neighbours on the colour wheel. Soft, with little tension.",
  complementary: "The opposite colour as the accent. Strong, so use it rarely.",
  "split-complementary": "Two colours next to the opposite. Contrast with less tension.",
  neutral: "Greys do most of the work, and the brand's colour is only for actions.",
} as const;
export type Scheme = keyof typeof SCHEMES;
export type Temperature = "warm" | "cool" | "match";
export const COLOUR_ROLES = ["primary", "onPrimary", "primaryPressed", "primaryText", "secondary", "onSecondary", "accent", "onAccent", "background", "surface", "surfaceElevated", "text", "textSecondary", "textMuted", "border", "divider", "success", "successSurface", "warning", "warningSurface", "error", "errorSurface", "info", "infoSurface", "disabled", "onDisabled", "pressed", "selected", "onSelected", "focus"] as const;
export type ColourRole = (typeof COLOUR_ROLES)[number];
export type Colours = Record<ColourRole, string>;
export type PairCheck = { text: ColourRole; on: ColourRole; ratio: number; needs: number; passes: boolean; for: string };

/** Moves the lightness until it can be read on everything it's used on. */
function readable(from: Lch, on: string[], needs: number, darker: boolean): string {
  let { l } = from;
  for (let i = 0; i < 100; i++) { const h = hex({ ...from, l }); if (on.every((o) => ratio(h, o) >= needs + 0.02)) return h; l += darker ? -0.01 : 0.01; if (l < 0 || l > 1) break; }
  return darker ? "#000000" : "#FFFFFF";
}
const turn = (h: number, by: number) => (h + by + 360) % 360;

function build(brand: Lch, brandHex: string, scheme: Scheme, temperature: Temperature, dark: boolean, keep: boolean): Colours {
  const orange = brand.h > 30 && brand.h < 85 && brand.c > 0.05;
  // An orange or yellow brand on tinted paper turns into the cream look that everyone has. Its greys stay plain.
  const tintHue = temperature === "warm" ? 60 : temperature === "cool" ? 250 : brand.h, tint = (orange && temperature !== "cool") || temperature === "warm" ? 0.002 : Math.min(0.008, brand.c / 12);
  const grey = (l: number, more = 1) => hex({ l, c: tint * more, h: tintHue });
  const background = dark ? grey(0.18, 1.4) : grey(0.982), surface = dark ? grey(0.215, 1.4) : "#FFFFFF", surfaceElevated = dark ? grey(0.255, 1.4) : "#FFFFFF";
  const selectedBase = { l: dark ? 0.32 : 0.93, c: Math.min(brand.c, dark ? 0.06 : 0.035), h: brand.h }, selected = scheme === "neutral" ? grey(dark ? 0.32 : 0.92, 1.5) : hex(selectedBase);
  const pages = [background, surface, surfaceElevated], down = !dark;
  const text = dark ? grey(0.95) : grey(0.22, 2), textSecondary = readable({ l: dark ? 0.78 : 0.46, c: tint * 1.6, h: tintHue }, pages, 5.6, down), textMuted = readable({ l: dark ? 0.66 : 0.56, c: tint * 1.6, h: tintHue }, pages, 4.5, down);

  const best = (fill: string) => (ratio("#FFFFFF", fill) >= 4.5 ? "#FFFFFF" : ratio(text, fill) >= 4.5 && !dark ? text : ratio("#111111", fill) >= 4.5 ? "#111111" : ratio("#FFFFFF", fill) > ratio("#111111", fill) ? "#FFFFFF" : "#111111");
  const fill = (from: Lch, exact?: string) => {
    if (exact && ratio(best(exact), exact) >= 4.5) return exact;
    let l = dark ? Math.max(from.l, 0.72) : Math.min(from.l, 0.62);
    for (let i = 0; i < 60; i++) { const h = hex({ ...from, l }); if (ratio(best(h), h) >= 4.5 && ratio(h, background) >= 3) return h; l += dark ? 0.01 : -0.01; }
    return hex({ ...from, l });
  };
  // In the dark, a deep brand colour disappears, so it gets lighter there unless it can be seen.
  const primary = fill(brand, keep || !dark || ratio(brandHex, background) >= 3 ? brandHex : undefined);
  const p = toLch(toRgb(primary)!);
  const [h2, h3] = scheme === "complementary" ? [brand.h, turn(brand.h, 180)] : scheme === "split-complementary" ? [turn(brand.h, 150), turn(brand.h, 210)] : scheme === "analogous" ? [turn(brand.h, 32), turn(brand.h, -32)] : [brand.h, brand.h];
  const secondary = scheme === "neutral" ? grey(dark ? 0.78 : 0.4, 2) : fill({ l: dark ? 0.76 : 0.5, c: Math.max(0.02, brand.c * 0.45), h: h2 }), accent = scheme === "neutral" ? primary : fill({ l: dark ? 0.78 : 0.55, c: Math.max(0.05, brand.c * 0.8), h: h3 });
  const status = (h: number, c: number) => { const soft = hex({ l: dark ? 0.29 : 0.955, c: dark ? 0.045 : 0.028, h }); return [readable({ l: dark ? 0.78 : 0.5, c, h }, [...pages, soft], 4.5, down), soft]; };
  const [success, successSurface] = status(152, 0.11), [warning, warningSurface] = status(78, 0.11), [error, errorSurface] = status(25, 0.17), [info, infoSurface] = status(245, 0.11);
  return {
    primary, onPrimary: best(primary), primaryPressed: hex({ ...p, l: p.l + (best(primary) === "#FFFFFF" ? -0.06 : 0.05) }), primaryText: readable({ ...brand, l: dark ? Math.max(brand.l, 0.7) : Math.min(brand.l, 0.6) }, [...pages, selected], 4.5, down),
    secondary, onSecondary: best(secondary), accent, onAccent: best(accent), background, surface, surfaceElevated, text, textSecondary, textMuted,
    border: readable({ l: dark ? 0.5 : 0.7, c: tint * 1.5, h: tintHue }, pages, 3, down), divider: grey(dark ? 0.32 : 0.905, 1.4), success, successSurface, warning, warningSurface, error, errorSurface, info, infoSurface,
    disabled: grey(dark ? 0.3 : 0.92), onDisabled: grey(dark ? 0.58 : 0.6), pressed: grey(dark ? 0.29 : 0.94, 1.4), selected, onSelected: readable({ l: dark ? 0.9 : 0.35, c: Math.min(brand.c, 0.09), h: brand.h }, [selected], 7, down),
    focus: readable({ ...brand, l: dark ? 0.75 : 0.55 }, pages, 3, down),
  };
}
export function checkPairs(colours: Colours): PairCheck[] {
  const list: [ColourRole, ColourRole, number, string][] = [
    ...(["background", "surface", "surfaceElevated"] as const).flatMap((on) => [["text", on, 4.5, "Text"], ["textSecondary", on, 4.5, "Text"], ["textMuted", on, 4.5, "Small text"], ["primaryText", on, 4.5, "Links"], ["error", on, 4.5, "Error text"], ["success", on, 4.5, "Status text"], ["warning", on, 4.5, "Status text"], ["info", on, 4.5, "Status text"], ["border", on, 3, "The edge of a field"], ["focus", on, 3, "Focus"]] as [ColourRole, ColourRole, number, string][]),
    ["onPrimary", "primary", 4.5, "Main button"], ["onPrimary", "primaryPressed", 4.5, "Main button, pressed"], ["onSecondary", "secondary", 4.5, "Second button"], ["onAccent", "accent", 4.5, "Accent"], ["primary", "background", 3, "The edge of the main button"], ["onSelected", "selected", 4.5, "A selected row"], ["primaryText", "selected", 4.5, "A selected tab"],
    ["success", "successSurface", 4.5, "Message"], ["warning", "warningSurface", 4.5, "Message"], ["error", "errorSurface", 4.5, "Message"], ["info", "infoSurface", 4.5, "Message"], ["text", "pressed", 4.5, "A pressed row"],
  ];
  return list.map(([text, on, needs, what]) => { const r = ratio(colours[text], colours[on]); return { text, on, ratio: Math.floor(r * 100) / 100, needs, passes: r >= needs, for: what }; });
}
const VISION = { protan: "red-blind", deutan: "green-blind", tritan: "blue-blind" } as const;
/** Pairs that mean different things and may look the same to some people. */
export function lookAlikes(colours: Colours) {
  const pairs: [ColourRole, ColourRole][] = [["success", "error"], ["success", "warning"], ["warning", "error"], ["primary", "error"], ["primary", "success"], ["info", "primary"]], out: { pair: string; for: string }[] = [];
  for (const [a, b] of pairs) { const x = toRgb(colours[a])!, y = toRgb(colours[b])!, who = (Object.keys(VISION) as (keyof typeof VISION)[]).filter((k) => difference(simulate(x, k), simulate(y, k)) < 0.075); if (who.length || difference(x, y) < 0.075) out.push({ pair: `${a} and ${b}`, for: difference(x, y) < 0.075 ? "everyone" : who.map((w) => VISION[w]).join(" and ") }); }
  return out;
}

export type PaletteInput = { brandColor: string; scheme?: Scheme; temperature?: Temperature; mode?: "light" | "dark" | "both"; preserveBrand?: boolean };
export function makePalette({ brandColor, scheme = "neutral", temperature = "match", mode = "both", preserveBrand = false }: PaletteInput) {
  const rgb = toRgb(brandColor);
  if (!rgb) throw new Error(`“${brandColor}” isn't a colour BlueKit can read. Use a hex value, such as #3F5F4B.`);
  const brandHex = toHex(rgb).toUpperCase(), brand = toLch(rgb), modes = mode === "both" ? (["light", "dark"] as const) : ([mode] as const), notes: string[] = [];
  const out = Object.fromEntries(modes.map((m) => [m, build(brand, brandHex, scheme, temperature, m === "dark", preserveBrand)])) as Partial<Record<"light" | "dark", Colours>>;
  const checks = Object.fromEntries(modes.map((m) => [m, checkPairs(out[m]!)])) as Partial<Record<"light" | "dark", PairCheck[]>>;
  for (const m of modes) {
    if (out[m]!.primary !== brandHex) notes.push(`In ${m} mode, buttons use ${out[m]!.primary} instead of ${brandHex}, so the words on them can be read and the button can be seen. Keep ${brandHex} for the logo and drawings.`);
    const failed = checks[m]!.filter((x) => !x.passes);
    for (const f of failed) notes.push(`In ${m} mode, ${f.text} on ${f.on} is ${f.ratio} to 1, and needs ${f.needs}. ${f.on === "background" && f.text === "primary" ? "Give the button a border." : "Don't use that pair."}`);
    const same = lookAlikes(out[m]!); if (same.length) notes.push(`In ${m} mode, ${same.map((s) => `${s.pair} look alike for ${s.for === "everyone" ? "everyone" : `some ${s.for} people`}`).join("; ")}. Add a word or an icon wherever both appear.`);
  }
  return { brand: brandHex, scheme: { id: scheme, about: SCHEMES[scheme] }, colours: out, checks, notes: [...new Set(notes)] };
}

/** The nearest colour with enough contrast: the same hue, lighter or darker. */
export function closestReadable(colour: Rgb, on: Rgb, needs: number): string {
  const from = toLch(colour), under = toHex(on), dark = readable(from, [under], needs, true), light = readable(from, [under], needs, false);
  const ok = [dark, light].filter((h) => ratio(h, under) >= needs).sort((a, b) => Math.abs(toLch(toRgb(a)!).l - from.l) - Math.abs(toLch(toRgb(b)!).l - from.l));
  return ok[0] ?? (ratio("#000000", under) > ratio("#FFFFFF", under) ? "#000000" : "#FFFFFF");
}
