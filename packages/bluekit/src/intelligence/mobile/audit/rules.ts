import { contrast, type Rgb, toHex } from "../../design/audit/color.ts";
import { ancestors, childNodes, walk, type Element, type Node, type Parsed } from "../../design/audit/parse.ts";
import { closestReadable, toLch } from "../colours.ts";
import type { Os } from "../types.ts";
import { Choice, isObject, Unknown, type Known, type Module, type Project } from "./evaluate.ts";
import type { MobileRuleId } from "./info.ts";
import { attribute, over, readColour, type Styles } from "./styles.ts";
import type { MobileAuditConfig, MobileFinding } from "./types.ts";

export type Draft = Partial<Pick<MobileFinding, "severity" | "confidence" | "category" | "explanation" | "recommendation" | "after" | "evidence" | "where" | "platforms" | "evidenceType" | "reference">> & { issue: string };
export type Place = Element | Node;
export type Ctx = { file: Parsed; module: Module; project: Project; styles: Styles; config: MobileAuditConfig; platforms: Os[]; nativewind: boolean; screen: boolean; report: (rule: MobileRuleId, at: Place, draft: Draft) => void; unresolved: (what: string, at: Element, code: string) => void };

/* ---------- What things are ---------- */

const PRESS = new Set(["Pressable", "TouchableOpacity", "TouchableHighlight", "TouchableWithoutFeedback", "TouchableNativeFeedback", "RectButton", "BorderlessButton", "BaseButton", "AnimatedPressable"]);
const BOXES = new Set(["View", "Animated.View", "SafeAreaView", "ScrollView", "Animated.ScrollView", "FlatList", "SectionList", "KeyboardAvoidingView", "KeyboardAwareScrollView", "", "Fragment", "React.Fragment", "Modal", "GestureHandlerRootView", "GestureDetector", "Link", "Swipeable", "ReanimatedSwipeable", "TouchableOpacity", "TouchableHighlight", "TouchableWithoutFeedback", "TouchableNativeFeedback", "Pressable", "Animated.Pressable"]);
const ICONS = /^(@expo\/vector-icons|react-native-vector-icons|@react-native-vector-icons|lucide-react-native|phosphor-react-native|expo-symbols|react-native-heroicons|react-native-svg|@hugeicons|iconsax|@tabler\/icons)/;
const PICTURES = /^(ImageBackground|LinearGradient|BlurView|GlassView|MeshGradientView|Animated\.Image|Image)$/;
export const isText = (el: Element) => /^(Animated\.)?Text$/.test(el.name);
export const isPress = (el: Element, c?: MobileAuditConfig) => PRESS.has(el.name) || /^Animated\.(Pressable|Touchable)/.test(el.name) || Boolean(c?.buttons?.includes(el.name));
const isIcon = (el: Element) => (el.from !== null && ICONS.test(el.from)) || /Icon$/.test(el.name) || el.name === "Svg";
const known = (el: Element) => el.from !== null && ICONS.test(el.from);
export const has = (el: Element, ...names: string[]) => names.some((n) => el.attrs.has(n));
const text = (el: Element, name: string) => { const v = el.attrs.get(name); return v?.kind === "text" ? v.value : null; };
const hidden = (el: Element) => ["aria-hidden", "accessibilityElementsHidden"].some((n) => { const v = el.attrs.get(n); return v?.kind === "boolean" && v.value; }) || (() => { const v = el.attrs.get("accessible"); return v?.kind === "boolean" && !v.value; })() || /^no/.test(text(el, "importantForAccessibility") ?? "");
const acts = (el: Element) => has(el, "onPress", "onLongPress", "onPressIn", "onPressOut");
export const tag = (ctx: Ctx, el: Element) => { const o = el.node.openingElement; return o ? ctx.file.source.slice(o.start, o.end).replace(/\s+/g, " ").slice(0, 220) : "<>"; };
const add = (ctx: Ctx, el: Element, prop: string) => tag(ctx, el).replace(/^<([\w.]+)/, `<$1 ${prop}`);

/** What a screen reader could say: the words of the Text inside, or a label. */
export function spoken(el: Element): { words: string; unsure: boolean; icons: Element[] } {
  let words = "", unsure = false; const icons: Element[] = [];
  for (const node of (el.node.children ?? []) as Node[]) {
    const e = node.type === "JSXExpressionContainer" ? node.expression : null;
    if (e && !/^(JSXEmptyExpression|StringLiteral|NumericLiteral|BooleanLiteral|NullLiteral)$/.test(e.type)) { let jsx = false; walk(e, (n) => { if (n.type === "JSXElement") jsx = true; }); if (!jsx) unsure = true; }
  }
  for (const child of el.children) {
    if (hidden(child)) { if (isIcon(child)) icons.push(child); continue; }
    if (has(child, "accessibilityLabel", "aria-label", "alt")) { words += text(child, "accessibilityLabel") ?? text(child, "aria-label") ?? text(child, "alt") ?? "…"; continue; }
    if (isText(child)) { const t = child.text; if (t || child.dynamicText || child.children.length || (child.node.children ?? []).some((n: Node) => n.type === "JSXExpressionContainer")) words += t || "…"; continue; }
    if (isIcon(child) || /^(Animated\.)?Image$/.test(child.name)) { icons.push(child); continue; }
    if (BOXES.has(child.name) || child.children.length) { const inner = spoken(child); words += inner.words; unsure ||= inner.unsure || (!BOXES.has(child.name) && !inner.words); icons.push(...inner.icons); continue; }
    unsure = true;
  }
  return { words: words.trim(), unsure, icons };
}

/** Like ancestors, and goes on from a row to its list. */
function* upward(el: Element) { for (let at = el.parent ?? el.host?.el ?? null; at; at = at.parent ?? at.host?.el ?? null) yield at; }
/** Drawn once for every item. */
const repeated = (el: Element) => el.inLoop || [el, ...upward(el)].some((a) => a.host?.prop === "renderItem");

/* ---------- Sizes ---------- */

const num = (v: Known | undefined): number | null => (typeof v === "number" ? v : null);
const first = (s: Map<string, Known>, ...keys: string[]) => { for (const k of keys) if (s.has(k)) return s.get(k); return undefined; };
function padding(s: Map<string, Known>, axis: "height" | "width"): number | null {
  const [a, b, c] = axis === "height" ? ["paddingTop", "paddingBottom", "paddingVertical"] : ["paddingLeft", "paddingRight", "paddingHorizontal"], more = axis === "width" ? [["paddingStart"], ["paddingEnd"]] : [[], []];
  const one = [first(s, ...more[0], a, c, "padding") ?? 0, first(s, ...more[1], b, c, "padding") ?? 0].map(num);
  return one[0] === null || one[1] === null ? null : one[0] + one[1];
}
/** The size of an element, if the code says. rough is set when it's worked out from what's inside. */
function size(ctx: Ctx, el: Element, axis: "height" | "width"): { value: number; rough: boolean } | null {
  const style = ctx.styles.of(el), s = style.values, min = num(s.get(axis === "height" ? "minHeight" : "minWidth")), exact = s.get(axis);
  if (typeof exact === "number") return { value: Math.max(exact, min ?? 0), rough: false };
  if (exact !== undefined || s.has("aspectRatio") || s.has("flex") || s.has("flexGrow") || (style.open && axis === "width")) return null;
  if (isIcon(el) || /Image$/.test(el.name)) { const v = num(ctx.styles.prop(el, "size") ?? ctx.styles.prop(el, axis)); return v === null ? null : { value: v, rough: false }; }
  if (isText(el)) { if (axis === "width" || style.open) return null; const f = num(s.get("fontSize") ?? 14), l = num(s.get("lineHeight") ?? null); return f === null ? null : { value: Math.max(l ?? Math.round(f * 1.2), min ?? 0) + (padding(s, axis) ?? 0), rough: true }; }
  if (style.open) return null;
  const pad = padding(s, axis); if (pad === null) return null;
  const kids = el.children.map((c) => size(ctx, c, axis)); if (!kids.length || kids.some((k) => !k)) return null;
  const row = s.get("flexDirection") === "row", gap = num(s.get("gap") ?? 0) ?? 0, along = (axis === "width") === row;
  const inner = along ? kids.reduce((n, k) => n + k!.value, 0) + gap * (kids.length - 1) : Math.max(...kids.map((k) => k!.value));
  if (axis === "width" && !row && !s.has("alignSelf") && s.get("position") !== "absolute" && el.parent && ctx.styles.of(el.parent).values.get("flexDirection") !== "row") return null; // It stretches.
  return { value: Math.max(inner + pad, min ?? 0), rough: true };
}
function slop(ctx: Ctx, el: Element, axis: "height" | "width"): number | null {
  const v = ctx.styles.prop(el, "hitSlop");
  if (v === undefined || v === null) return 0;
  if (typeof v === "number") return v * 2;
  if (!isObject(v)) return null;
  const sides = (axis === "height" ? ["top", "bottom"] : ["left", "right"]).map((k) => num(v[k] ?? 0));
  return sides[0] === null || sides[1] === null ? null : sides[0] + sides[1];
}

/* ---------- Checks on elements ---------- */

type Check = (ctx: Ctx) => void;
const each = (test: (el: Element, ctx: Ctx) => void): Check => (ctx) => { for (const el of ctx.file.elements) test(el, ctx); };

const names = each((el, ctx) => {
  if (!isPress(el, ctx.config) || !acts(el) || hidden(el) || el.spread) return;
  if (has(el, "accessibilityLabel", "aria-label", "accessibilityLabelledBy", "aria-labelledby")) { const said = text(el, "accessibilityLabel") ?? text(el, "aria-label"); if (said === null || said.trim()) return; }
  const s = spoken(el);
  if (s.words || s.unsure || (!s.icons.length && el.children.length)) return;
  if (!s.icons.length && ctx.styles.of(el).values.get("position") === "absolute") return; // Usually the backdrop of a sheet.
  const icon = s.icons[0], iconName = icon ? text(icon, "name") ?? icon.name : null;
  ctx.report("control-name", el, { issue: icon ? `This button has only an icon${iconName ? ` (${iconName})` : ""} and no name.` : "This button has no words and no label.", confidence: !icon || s.icons.every(known) ? "high" : "medium", after: add(ctx, el, `accessibilityLabel="Say what it does"`) });
});
const roles = each((el, ctx) => {
  if (!isPress(el, ctx.config) || !has(el, "onPress") || el.spread || hidden(el) || has(el, "accessibilityRole", "role")) return;
  if (ctx.config.buttons?.includes(el.name)) return;
  ctx.report("control-role", el, { issue: `${el.name} doesn't say that it's a button.`, after: add(ctx, el, `accessibilityRole="button"`) });
});
const states = each((el, ctx) => {
  if (!isPress(el, ctx.config) || el.spread || has(el, "accessibilityState", "aria-selected", "aria-checked", "aria-expanded")) return;
  const tests = [...ctx.styles.of(el).values.values(), ...el.children.flatMap((c) => [...ctx.styles.of(c).values.values()])].filter((v): v is Choice => v instanceof Choice).map((v) => v.test);
  const test = tests.find((t) => /\b(is)?(selected|active|checked|expanded|current|done|completed|on)\b|===/i.test(t) && !/pressed|disabled|loading|dark|scheme|Platform|focused|error|length/i.test(t));
  if (test) ctx.report("control-state", el, { issue: `Its look depends on “${test.slice(0, 50)}”, and a screen reader isn't told.`, after: add(ctx, el, `accessibilityState={{ selected: ${test.slice(0, 50)} }}`) });
});
const fields = each((el, ctx) => {
  if (el.name !== "TextInput" || el.spread) return;
  if (!has(el, "accessibilityLabel", "aria-label", "accessibilityLabelledBy", "aria-labelledby")) {
    const hint = text(el, "placeholder"), ph = has(el, "placeholder");
    ctx.report("field-name", el, { issue: ph ? `This field is only named by its placeholder${hint ? ` (“${hint}”)` : ""}.` : "This field has no name.", severity: ph ? "medium" : "high", after: add(ctx, el, `accessibilityLabel="${hint ?? "What to enter"}"`) });
  }
  const secret = el.attrs.get("secureTextEntry");
  if (secret && !(secret.kind === "boolean" && !secret.value) && !has(el, "autoComplete", "textContentType")) ctx.report("field-autofill", el, { issue: "Password managers can't tell what this password field is for.", after: add(ctx, el, `autoComplete="current-password" textContentType="password"`) });
  else if (/e-?mail/i.test(`${text(el, "placeholder") ?? ""} ${text(el, "accessibilityLabel") ?? ""}`) && !has(el, "keyboardType", "inputMode")) ctx.report("field-autofill", el, { issue: "This email field opens the normal keyboard.", after: add(ctx, el, `keyboardType="email-address" autoComplete="email" autoCapitalize="none"`) });
});
const targets = each((el, ctx) => {
  if (!isPress(el, ctx.config) || !acts(el) || ctx.config.buttons?.includes(el.name)) return;
  const sizes = (["height", "width"] as const).map((axis) => { const s = size(ctx, el, axis), extra = slop(ctx, el, axis); return s && extra !== null ? { axis, value: s.value + extra, drawn: s.value, extra, rough: s.rough } : null; }).filter((x) => x !== null);
  const least = sizes.sort((a, b) => a.value - b.value)[0];
  if (!least) { if (ctx.styles.of(el).open) ctx.unresolved("Sizes of targets", el, ctx.styles.of(el).open!); return; }
  if (least.value >= 48 || least.value <= 0) return;
  const ios = ctx.platforms.includes("ios"), android = ctx.platforms.includes("android");
  if (least.value >= 44 && !android) return;
  const n = Math.round(least.value), side = least.axis === "height" ? "tall" : "wide", by = Math.ceil((48 - least.value) / 2 / 2) * 2;
  const how = least.extra ? `, with hitSlop` : "", severity = n < 24 ? "high" : n < 28 ? "medium" : n < 44 ? "low" : "suggestion";
  ctx.report("touch-target", el, {
    issue: `This target is ${least.rough ? "about " : ""}${n} ${side}${how}. ${n >= 44 ? "That's fine on iOS. Google asks for 48 on Android." : ios && android ? "Apple's default is 44, and Google asks for 48." : ios ? "Apple's default is 44." : "Google asks for 48."}`,
    severity, confidence: least.rough || least.extra ? "medium" : "high", category: n < 28 && !least.rough ? "confirmed" : n >= 44 ? "manual" : "usability", platforms: n >= 44 ? ["android"] : undefined,
    after: has(el, "hitSlop") ? undefined : add(ctx, el, `hitSlop={${by}}`),
  });
});

const BOLD = new Set(["bold", "600", "700", "800", "900", "semibold", "heavy", "black"]);
/** Colours of text against the nearest solid background we can be sure of. */
const contrasts = each((el, ctx) => {
  if (!isText(el) || (!el.text && !el.dynamicText && !(el.node.children ?? []).length)) return;
  const own = ctx.styles.of(el), up = [...upward(el)];
  const chain = [el, ...up.slice(0, Math.max(0, up.findIndex((a) => !isText(a)) === -1 ? up.length : up.findIndex((a) => !isText(a))))];
  const pickFrom = (key: string) => { for (const t of chain) { const v = ctx.styles.of(t).values.get(key); if (v !== undefined) return v; } return undefined; };
  const colour = pickFrom("color"), open = chain.map((t) => ctx.styles.of(t).open).find(Boolean) ?? null;
  if (colour === undefined) { if (open) ctx.unresolved("Colours of text", el, open); return; }
  if (up.some((a) => isPress(a) && a.attrs.get("disabled")?.kind === "boolean")) return;
  const layers: { rgb: Rgb; alpha: number }[] = []; let ground: Known | undefined, distance = 0, moved = own.values.get("position") === "absolute";
  for (const a of [el, ...up]) {
    distance++;
    if (a !== el && PICTURES.test(a.name)) { ctx.unresolved("Text over a picture, a gradient or blur", el, `<${a.name}>`); return; }
    if (a !== el && !isText(a) && !BOXES.has(a.name) && !isPress(a)) { ctx.unresolved("Backgrounds set by another component", el, `<${a.name}>`); return; }
    const s = ctx.styles.of(a), o = s.values.get("opacity"), bg = s.values.get("backgroundColor") ?? ((a.name === "ScrollView" || a.name === "FlatList") ? ctx.styles.of(a, "contentContainerStyle").values.get("backgroundColor") : undefined);
    if (a !== el && typeof o === "number" && o < 1) { ctx.unresolved("Text in something see-through", el, `opacity: ${o}`); return; }
    if (s.values.get("position") === "absolute") moved = true;
    if (bg !== undefined) { const c = readColour(bg as Known); if (c && c.alpha < 1) { if (c.alpha > 0) layers.push(c); continue; } ground = bg; break; }
    if (s.open) { ctx.unresolved("Backgrounds", el, s.open); return; }
  }
  if (ground === undefined) { ctx.unresolved("Text whose background is set somewhere else", el, tag(ctx, el)); return; }
  const pairs: [Known, Known][] = colour instanceof Choice && ground instanceof Choice ? (colour.test === ground.test ? [[colour.yes, ground.yes], [colour.no, ground.no]] : []) : colour instanceof Choice ? [[colour.yes, ground], [colour.no, ground]] : ground instanceof Choice ? [[colour, ground.yes], [colour, ground.no]] : [[colour, ground]];
  const sizeOf = pickFrom("fontSize"), f = num(sizeOf ?? (open ? undefined : 14)), bold = BOLD.has(String(pickFrom("fontWeight") ?? "")), needs = f !== null && (f >= 18 || (bold && f >= 14)) ? 3 : f === null ? 3 : 4.5, opacity = own.values.get("opacity");
  let sure = false;
  for (const [t, b] of pairs) {
    const top = readColour(t), under = readColour(b);
    if (!top || !under || under.alpha < 1) continue;
    sure = true;
    if (top.alpha === 0) continue;
    const back = layers.reduceRight((acc, l) => over(l, acc), under.rgb), front = over({ rgb: top.rgb, alpha: top.alpha * (typeof opacity === "number" ? opacity : 1) }, back), r = contrast(front, back);
    if (r >= needs) continue;
    const dark = ctx.styles.mode.scheme === "dark", shown = Math.floor(r * 100) / 100;
    ctx.report("contrast", el, {
      issue: `${toHex(front).toUpperCase()} on ${toHex(back).toUpperCase()} is ${shown} to 1${dark ? " in dark mode" : ""}. ${f === null ? "Even large text needs 3." : `Text of ${f}${bold ? " in bold" : ""} needs ${needs}.`}`,
      severity: r < 3 ? "high" : "medium", confidence: moved || distance > 5 ? "medium" : "high", category: moved ? "usability" : "confirmed",
      recommendation: `Use ${closestReadable(front, back, needs)}, which keeps the hue, or a darker colour from the theme.`.replace("a darker", contrast([255, 255, 255], back) > contrast([0, 0, 0], back) ? "a lighter" : "a darker"),
    });
  }
  if (!sure) { const v = [colour, ground].flatMap((x) => (x instanceof Choice ? [x.yes, x.no] : [x])).find((x) => x instanceof Unknown); ctx.unresolved("Colours that are only known when the app runs", el, v instanceof Unknown ? v.code : tag(ctx, el)); }
});
const scaling: Check = (ctx) => {
  for (const el of ctx.file.elements) {
    const on = el.attrs.get("allowFontScaling"), max = ctx.styles.prop(el, "maxFontSizeMultiplier");
    if (isIcon(el)) continue; // Icon fonts keep their size.
    if (on?.kind === "boolean" && !on.value) ctx.report("font-scaling-off", el, { issue: "This text ignores the size people chose on their phone.", after: tag(ctx, el).replace(/\s*allowFontScaling=\{false\}/, "") });
    else if (typeof max === "number" && max >= 1 && max < 2) ctx.report("font-scaling-off", el, { issue: `This text stops growing at ${max} times its size.`, severity: max < 1.3 ? "medium" : "low", confidence: "high", category: max < 1.3 ? "confirmed" : "manual", explanation: "Apple recommends that text can grow to twice its size. A cap can be fine for very large numbers and tab labels." });
  }
  walk(ctx.module.ast, (n) => { if (n.type === "AssignmentExpression" && /Text(Input)?\.defaultProps/.test(src(ctx, n.left)) && /allowFontScaling/.test(src(ctx, n)) && /false/.test(src(ctx, n.right))) ctx.report("font-scaling-off", n, { issue: "Text scaling is switched off for the whole app.", severity: "high" }); });
};
const src = (ctx: Ctx, n: Node) => ctx.module.source.slice(n.start, n.end);
const typeSizes = each((el, ctx) => {
  if (!isText(el)) return;
  const s = ctx.styles.of(el).values, f = num(s.get("fontSize")), l = num(s.get("lineHeight"));
  if (f !== null && f < 12 && f > 0) ctx.report("tiny-text", el, { issue: `This text is ${f}. ${f < 11 ? "That's under the smallest size of both platforms." : "Google advises at least 12."}`, severity: f < 11 ? "medium" : "low", platforms: f < 11 ? ctx.platforms : ["android"] });
  if (f !== null && f >= 44 && !/^[\d\s.,:%+\-–€$£¥…]*$/.test(el.text) && el.text) ctx.report("large-heading", el, { issue: `This heading is ${f}.` });
  if (f !== null && l !== null && l < f * 1.05) ctx.report("text-clipping", el, { issue: `Lines of ${l} are too tight for text of ${f}. Letters can be cut off or touch.`, confidence: "high", recommendation: `Use a lineHeight of about ${Math.round(f * (f >= 24 ? 1.2 : 1.4))}.` });
});
const clipping = each((el, ctx) => {
  if (isText(el) && !ctx.styles.of(el).values.has("height")) return;
  const s = ctx.styles.of(el).values, h = num(s.get("height"));
  if (h === null || h > 160 || el.name === "TextInput" || isIcon(el) || PICTURES.test(el.name)) return;
  const words = isText(el) ? [el] : el.children.filter(isText); if (!words.length) return;
  const need = words.map((t) => { const v = ctx.styles.of(t).values, f = num(v.get("fontSize") ?? 14); return f === null ? 0 : (num(v.get("lineHeight")) ?? f * 1.2) * 2; }), row = s.get("flexDirection") === "row", total = (row ? Math.max(...need) : need.reduce((a, b) => a + b, 0)) + (padding(s, "height") ?? 0);
  if (total > h + 1) ctx.report("text-clipping", el, { issue: `The height is fixed at ${h}. At twice the text size, the words need about ${Math.round(total)}.`, severity: s.get("overflow") === "hidden" ? "high" : "medium" });
});
const layout = each((el, ctx) => {
  const s = ctx.styles.of(el).values, top = num(s.get("top")), bottom = num(s.get("bottom")), insets = /useSafeAreaInsets|SafeAreaView|SafeAreaProvider|initialWindowMetrics/.test(ctx.module.source);
  const root = !el.parent || (!el.parent.parent && ctx.styles.of(el.parent).values.get("flex") === 1);
  if (ctx.screen && root && !insets && !/^(Modal|Text)$/.test(el.name)) {
    if (s.get("position") === "absolute" && ((bottom !== null && bottom < 34 && !(s.get("left") === 0 && top === 0)) || (top !== null && top < 60 && top > 0))) ctx.report("unsafe-position", el, { issue: bottom !== null && bottom < 34 && !(top !== null && top > 0) ? `This sits ${bottom} from the bottom, where the home indicator or the gesture bar is.` : `This sits ${top} from the top, where the status bar or the camera is.` });
    const guess = num(s.get("paddingTop")) ?? num(s.get("marginTop"));
    if (!el.parent && guess !== null && guess >= 40 && guess <= 70) ctx.report("unsafe-position", el, { issue: `The space at the top is a guess (${guess}). It's different on each phone.`, after: undefined });
  }
  const w = num(s.get("width")), h = num(s.get("height"));
  if (!isIcon(el) && !["Svg", "Image"].includes(el.name) && s.get("position") !== "absolute") {
    if (w !== null && w >= 300) ctx.report("fixed-screen-size", el, { issue: `The width is fixed at ${w}. The narrowest phones are about 320 wide, and tablets are much wider.`, severity: w > 340 ? "medium" : "low" });
    else if (h !== null && h >= 560) ctx.report("fixed-screen-size", el, { issue: `The height is fixed at ${h}, which is most of a small phone.` });
  }
  if (el.name === "SafeAreaView" && el.from === "react-native") ctx.report("old-safe-area", el, { issue: "This is React Native's own SafeAreaView, which is deprecated." });
  if (el.name === "Modal" && (el.from === "react-native" || el.from === null)) {
    if (!has(el, "onRequestClose") && !el.spread) ctx.report("modal-close", el, { issue: "Android's back does nothing while this modal is open.", platforms: ["android"], after: add(ctx, el, "onRequestClose={close}") });
    if ([...ancestors(el)].some((a) => a.name === "Modal")) ctx.report("stacked-modals", el, { issue: "This modal opens on top of another one." });
  }
});
const dimensions: Check = (ctx) => {
  const top = new Set<Node>();
  for (const s of ctx.module.ast.body as Node[]) { const d = s.type === "ExportNamedDeclaration" ? s.declaration : s; if (d?.type === "VariableDeclaration") for (const v of d.declarations as Node[]) if (v.init && !/Function/.test(v.init.type)) walk(v.init, (n) => { if (/Function/.test(n.type)) return false; if (n.type === "CallExpression" && /Dimensions\.get$/.test(src(ctx, n.callee))) top.add(n); }); }
  for (const n of top) ctx.report("fixed-screen-size", n, { issue: "The screen's size is read once, when the file loads. It stays wrong after turning or folding.", confidence: "high", evidence: src(ctx, n), after: "const { width, height } = useWindowDimensions();" });
};

/* ---------- Surfaces ---------- */

const card = (ctx: Ctx, el: Element) => {
  if (!/^(Animated\.)?View$/.test(el.name)) return false;
  const s = ctx.styles.of(el).values, r = num(s.get("borderRadius")), h = num(s.get("height")), w = num(s.get("width"));
  if (r === null || r < 6 || (h !== null && h < 60) || (w !== null && w < 80)) return false;
  const fill = readColour(s.get("backgroundColor")), edge = (num(s.get("borderWidth")) ?? 0) > 0 || s.has("shadowRadius") || (num(s.get("elevation")) ?? 0) > 0;
  return Boolean((fill && fill.alpha > 0) || edge || s.get("backgroundColor") instanceof Choice) && (padding(s, "height") ?? 0) >= 12;
};
const surfaces: Check = (ctx) => {
  const cards = new Set(ctx.file.elements.filter((el) => card(ctx, el)));
  for (const el of cards) { const outer = [...ancestors(el)].filter((a) => cards.has(a)); if (outer.length) ctx.report("nested-cards", el, { issue: outer.length > 1 ? "This card is inside two others." : "This card is inside another card.", severity: outer.length > 1 ? "medium" : "low" }); }
  for (const el of ctx.file.elements) { const kids = el.children.filter((c) => cards.has(c)); if (kids.length >= 4 && kids.length === el.children.filter((c) => !isText(c)).length) ctx.report("all-cards", el, { issue: `All ${kids.length} sections here are cards.` }); }
  for (const el of ctx.file.elements) {
    const s = ctx.styles.of(el).values, r = num(s.get("shadowRadius")), c = readColour(s.get("shadowColor")), offset = s.get("shadowOffset"), flat = !isObject(offset) || (num(offset.height) ?? 0) === 0;
    if (r !== null && r >= 8 && c && toLch(c.rgb).c > 0.08 && flat) ctx.report("glow", el, { issue: "This has a coloured glow around it." });
    else if ((r !== null && r >= (repeated(el) ? 12 : 24)) || (num(s.get("elevation")) ?? 0) >= 16) ctx.report("heavy-effects", el, { issue: repeated(el) ? "Every row in this list has a large shadow." : "This has a very large shadow." });
    if (el.name === "BlurView" && repeated(el)) ctx.report("heavy-effects", el, { issue: "Every row in this list has its own blur.", severity: "medium" });
    if (/Gradient$/.test(el.name)) {
      const colors = ctx.styles.prop(el, "colors"), hues = (Array.isArray(colors) ? colors : []).map(readColour).filter((x) => x !== null).map((x) => toLch(x.rgb)).filter((x) => x.c > 0.06).map((x) => x.h);
      if (hues.length > 1 && hues.some((h) => h > 285 && h < 330) && hues.some((h) => h > 225 && h <= 285)) ctx.report("stock-gradient", el, { issue: "This is a purple to blue gradient." });
      else if (hues.length >= 4) ctx.report("stock-gradient", el, { issue: `This gradient has ${hues.length} strong colours.`, explanation: "It has no clear job, and text on it can't keep its contrast." });
    }
  }
  const blur = ctx.file.elements.filter((el) => el.name === "BlurView" && !repeated(el)); if (blur.length >= 2) ctx.report("heavy-effects", blur[0], { issue: `This file has ${blur.length} blurred layers.` });
  const wide = ctx.file.elements.filter((el) => /^(ScrollView|FlatList|FlashList|Carousel)$/.test(el.name) && (has(el, "horizontal") || el.name === "Carousel")); if (wide.length >= 3) ctx.report("many-carousels", wide[2], { issue: `There are ${wide.length} sideways lists in this file.` });
};

/* ---------- Touch, motion, performance ---------- */

const pressing = each((el, ctx) => {
  if (isPress(el, ctx.config) && has(el, "onLongPress") && !has(el, "onPress") && !has(el, "accessibilityActions")) ctx.report("gesture-only", el, { issue: "This reacts only to a long press." });
  if (/^(Animated\.)?Pressable$/.test(el.name) && has(el, "onPress") && !el.spread && !has(el, "android_ripple")) {
    const st = attribute(el, "style")?.value, moving = st && /pressed/.test(ctx.file.source.slice(st.start, st.end)), kids = ctx.file.source.slice(el.node.openingElement.end, el.node.closingElement?.start ?? el.node.end);
    const e = st?.type === "JSXExpressionContainer" ? st.expression : null, named = e && (e.type === "Identifier" || e.type === "CallExpression"), backdrop = ctx.styles.of(el).values.get("position") === "absolute" && !el.children.length;
    if (!moving && !/^\s*\{\s*\(?\{?\s*pressed/.test(kids) && !has(el, "onPressIn") && !(named && ctx.styles.of(el).open) && !backdrop) ctx.report("press-feedback", el, { issue: "Nothing changes while this is pressed.", after: st ? undefined : add(ctx, el, "style={({ pressed }) => pressed && styles.pressed}") });
  }
  if (/^(Reanimated)?Swipeable$|^SwipeListView$/.test(el.name)) { const inside = ctx.file.source.slice(el.node.start, el.node.end); if (!/accessibilityActions/.test(inside)) ctx.report("gesture-only", el, { issue: "These actions are behind a swipe, and nothing here offers them another way." }); }
  if (el.name === "GestureDetector" && !/accessibilityActions/.test(ctx.file.source)) ctx.report("gesture-only", el, { issue: "This follows a gesture, and nothing in the file offers another way.", severity: "low", confidence: "low" });
});
const pan: Check = (ctx) => { const el = ctx.file.elements.find((e) => e.spread && /panHandlers/.test(tag(ctx, e))); if (el && !/accessibilityActions/.test(ctx.file.source)) ctx.report("gesture-only", el, { issue: "This has to be dragged, and nothing in the file offers another way.", confidence: "low" }); };
const moving: Check = (ctx) => {
  const source = ctx.module.source, careful = /useReducedMotion|isReduceMotionEnabled|reduceMotionChanged|ReducedMotionConfig/.test(source), loading = /spinner|skeleton|loading|shimmer/i.test(ctx.file.path + ctx.file.components.map((c) => c.name).join(" "));
  walk(ctx.module.ast, (n) => {
    if (n.type !== "CallExpression") return;
    const name = src(ctx, n.callee), args = n.arguments as Node[];
    if (/Animated\.loop$/.test(name) && !careful && !loading) ctx.report("endless-motion", n, { issue: "This repeats, and doesn't check the setting for less movement.", evidence: src(ctx, n).slice(0, 200) });
    if (/withRepeat$/.test(name) && args[1] && src(ctx, args[1]) === "-1" && /ReduceMotion\.Never/.test(src(ctx, n))) ctx.report("endless-motion", n, { issue: "This repeats forever, also for people who asked for less movement.", confidence: "high", evidence: src(ctx, n).slice(0, 200) });
    if (/(withTiming|Animated\.timing)$/.test(name) && args[1]?.type === "ObjectExpression") { const d = (args[1].properties as Node[]).find((p) => p.key?.name === "duration")?.value, ms = d?.type === "NumericLiteral" ? d.value : 0; if (ms > 600 && !loading && !/loop|repeat/i.test(source.slice(Math.max(0, n.start - 60), n.start))) ctx.report("slow-motion", n, { issue: `This takes ${ms} ms.`, evidence: src(ctx, n).slice(0, 160) }); }
    if (/^(React\.)?useEffect$/.test(name) && /Function/.test(args[0]?.type ?? "")) {
      const body = args[0].body as Node, code = src(ctx, body), starts = code.match(/\bsetInterval\(|\.(addEventListener|addListener)\(/);
      const returns = body.type !== "BlockStatement" || (body.body as Node[]).some((s) => s.type === "ReturnStatement" && s.argument) || /\breturn\s+(\(\)|function|\w+\.remove)/.test(code);
      if (starts && !returns) ctx.report("timer-cleanup", n, { issue: starts[0].startsWith("setInterval") ? "This timer is never stopped." : "This listener is never removed.", evidence: code.slice(0, 200) });
    }
  });
  const entering = ctx.file.elements.filter((e) => has(e, "entering")); if (entering.length >= 5 || entering.filter(repeated).length) ctx.report("entrance-everywhere", entering.find(repeated) ?? entering[0], { issue: entering.some(repeated) ? "Every row in this list animates in." : `${entering.length} things on this screen animate in.` });
  for (const [local, from] of ctx.file.imports) if (/confetti/i.test(from)) { const el = ctx.file.elements.find((e) => e.name === local); if (el) ctx.report("confetti", el, { issue: "This shows confetti." }); }
};
const lists = each((el, ctx) => {
  if (el.name !== "ScrollView" || has(el, "horizontal")) return;
  walk(el.node, (n) => {
    if (n !== el.node && n.type === "JSXElement" && /^(FlatList|SectionList|FlashList)$/.test(n.openingElement.name.name ?? "")) return false;
    if (n.type !== "CallExpression" || n.callee.type !== "MemberExpression" || n.callee.property.name !== "map") return;
    const v = ctx.project.read(n.callee.object, ctx.styles.scope(el), ctx.styles.mode);
    if (Array.isArray(v) && v.length <= 30) return false;
    ctx.report("unbounded-list", n, { issue: `All of ${src(ctx, n.callee.object).slice(0, 60)} is drawn at once.`, evidence: src(ctx, n).slice(0, 160) }); return false;
  });
});

/* ---------- Navigation, platform, words ---------- */

const EMOJI = /\p{Extended_Pictographic}/u;
const nav: Check = (ctx) => {
  for (const el of ctx.file.elements) {
    if (/^(Tabs|NativeTabs|BottomTabs?(\.Navigator)?|Tab\.Navigator|Tabs\.Navigator)$/.test(el.name)) {
      const tabs = el.children.filter((c) => /(\.Screen|\.Trigger)$/.test(c.name) && !/href:\s*null|hidden/.test(tag(ctx, c)));
      if (tabs.length > 5) ctx.report("many-tabs", el, { issue: `There are ${tabs.length} tabs.` });
    }
  }
  walk(ctx.module.ast, (n) => {
    if (n.type !== "ObjectProperty") return;
    const key = n.key.name ?? n.key.value;
    if (key === "tabBarShowLabel" && n.value.type === "BooleanLiteral" && !n.value.value) ctx.report("tab-labels", n, { issue: "The tab bar shows icons without words.", evidence: src(ctx, n) });
    if (key === "tabBarIcon" && EMOJI.test(src(ctx, n.value))) ctx.report("emoji-icons", n, { issue: "This tab uses an emoji as its icon.", evidence: src(ctx, n).slice(0, 160) });
  });
};
const web: Check = (ctx) => {
  const guarded = /Platform\.OS\s*[!=]==?\s*["']web["']/.test(ctx.module.source);
  const html = guarded ? [] : ctx.file.elements.filter((e) => e.native && !/^(svg|path|g|circle|rect|line|polygon|polyline|ellipse|defs|stop|text|tspan)$/.test(e.name));
  for (const el of html) ctx.report("web-only", el, { issue: `<${el.name}> is HTML, and React Native doesn't have it.` });
  for (const [, from] of ctx.file.imports) {
    const s = (ctx.module.ast.body as Node[]).find((x) => x.type === "ImportDeclaration" && x.source.value === from)!;
    if (/^framer-motion$|^motion\/react$|^react-dom|^next\/|^bluekit\/|^@radix-ui\/react-|^@headlessui\//.test(from)) ctx.report("web-only", s, { issue: `${from} is made for the web.`, evidence: src(ctx, s) });
  }
  for (const s of ctx.module.ast.body as Node[]) if (s.type === "ImportDeclaration" && /\.(css|scss)$/.test(s.source.value) && !ctx.nativewind) ctx.report("web-only", s, { issue: "This imports a CSS file.", evidence: src(ctx, s) });
  if (!guarded) walk(ctx.module.ast, (n) => { if (n.type === "MemberExpression" && !n.computed && n.object.type === "Identifier" && /^(document|localStorage|sessionStorage)$/.test(n.object.name) && !ctx.module.scope.names.has(n.object.name) && !ctx.module.imports.has(n.object.name)) { ctx.report("web-only", n, { issue: `${n.object.name} only exists in a browser.`, evidence: src(ctx, n) }); return false; } });
  const styled = ctx.file.elements.find((e) => has(e, "className") && !e.native); if (styled && !ctx.nativewind) ctx.report("web-only", styled, { issue: "className does nothing here unless NativeWind or something like it is set up.", severity: "medium", confidence: "low", category: "manual", recommendation: "If the project has NativeWind, ignore this. If not, use StyleSheet." });
  const fonts = new Set<string>();
  for (const el of ctx.file.elements) { const f = ctx.styles.of(el).values.get("fontFamily"); if (typeof f === "string" && !fonts.has(f) && /^(inter|roboto|arial|helvetica|poppins|montserrat|manrope|plus ?jakarta|geist)([\s_-]|$|[A-Z])/i.test(f)) { fonts.add(f); ctx.report("default-font", el, { issue: `The text uses ${f.split(/[-_]/)[0]}.`, evidence: `fontFamily: "${f}"` }); } }
  const caps = ctx.file.elements.filter((el) => isText(el) && ctx.styles.of(el).values.get("textTransform") === "uppercase"); if (caps.length >= 2) ctx.report("uppercase-labels", caps[0], { issue: `${caps.length} labels in this file are in capitals.` });
  if (ctx.screen && ctx.file.elements.some((e) => e.name === "TextInput") && !/KeyboardAvoidingView|automaticallyAdjustKeyboardInsets|KeyboardAware|keyboard-controller|useAnimatedKeyboard|KeyboardStickyView/.test(ctx.module.source)) ctx.report("keyboard-cover", ctx.file.elements.find((e) => e.name === "TextInput")!, { issue: "Nothing here makes room for the keyboard." });
};

const STOCK = /welcome back,? (superstar|champ|rockstar|legend|hero)|crush (your|those|the|today)|let'?s crush|unlock your (full )?potential|your journey (starts|begins)|(transform|change) your life|you'?ve got this|you got this|elevate your|(discover|unlock) endless|endless possibilities|supercharge your|level up your|take .{3,20} to the next level|seamless(ly)? (experience|integrat)/i;
const PRESSURE = /(lost|broke|broken|losing|lose) your (\d+[- ]day )?streak|don'?t (break|lose) your streak|you('ve| have)? (failed|missed) (your|a|\d+|yesterday)|we('re| are) (disappointed|sad)|you('re| are) (falling )?behind|last chance|hurry|only \d+ (left|spots?|hours?)|act now|don'?t give up on|you let .{2,20} down|no,? (thanks,? )?i (don'?t|hate|prefer)/i;
const PROOF = /\b(trusted|loved|used) by (over |more than )?[\d,.]+\s?[kKmM+]*|\b[\d,.]+[kKmM]?\+ (happy )?(users|customers|people|members|downloads|reviews)|\b\d(\.\d)? stars?\b.*(review|rating)|\brated \d\.\d|\b\d+x (more|faster)|\b\d{2}% of (users|people|members)/i;
const speech: Check = (ctx) => {
  const say = (n: Node, value: string) => {
    if (value.length < 6 || value.length > 400) return;
    const ev = { evidence: value.trim().replace(/\s+/g, " ").slice(0, 160) }, s = value.match(STOCK), p = value.match(PRESSURE), f = value.match(PROOF);
    if (s) ctx.report("stock-phrases", n, { issue: `“${s[0]}” could be in any app.`, ...ev });
    if (p) ctx.report("pressure-words", n, { issue: `“${p[0]}” may push or shame people.`, ...ev });
    if (f) ctx.report("invented-proof", n, { issue: `“${f[0]}” needs a real source.`, ...ev });
  };
  walk(ctx.module.ast, (n) => { if (n.type === "ImportDeclaration") return false; if (n.type === "JSXText" || n.type === "StringLiteral") say(n, String(n.value)); if (n.type === "TemplateElement") say(n, n.value.cooked ?? ""); });
};

/** Which modes a check needs. Colours differ between light and dark, and styles between phones. */
export const CHECKS: { run: Check; modes: "one" | "os" | "all" }[] = [
  ...[names, roles, fields, scaling, dimensions, pressing, pan, moving, lists, nav, web, speech].map((run) => ({ run, modes: "one" as const })),
  ...[targets, typeSizes, clipping, layout, surfaces, states].map((run) => ({ run, modes: "os" as const })), { run: contrasts, modes: "all" as const },
];
/** Every node of a file, for the app-wide checks. */
export const allNodes = (n: Node): Node[] => [n, ...childNodes(n).flatMap(allNodes)];
