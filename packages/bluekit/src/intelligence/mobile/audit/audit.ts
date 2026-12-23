import { parseFile, type Element, type Node, type Parsed } from "../../design/audit/parse.ts";
import { LIMITS } from "../../design/audit/audit.ts";
import { toRgb } from "../../design/audit/color.ts";
import type { AuditFile, FindingCategory } from "../../design/audit/types.ts";
import { referenceById } from "../../design/references.ts";
import { ACCESSIBILITY_PROOF } from "../accessibility.ts";
import { difference } from "../colours.ts";
import { PERFORMANCE_NOTE } from "../performance.ts";
import { BOTH } from "../types.ts";
import { findThemes, handwritten, measure, type FileInfo, type Measured, type ThemeFile } from "./consistency.ts";
import { fold, Project, type Mode } from "./evaluate.ts";
import { MOBILE_RULES, type MobileRuleId, type Rule } from "./info.ts";
import { isNativeFile } from "../../design/audit/native.ts";
import { CHECKS, isPress, tag, type Ctx, type Draft, type Place } from "./rules.ts";
import { readColour, Styles } from "./styles.ts";
import type { MobileAuditConfig, MobileAuditInput, MobileAuditResult, MobileFinding, MobileSeverity } from "./types.ts";

const CODE = /\.[cm]?[jt]sx?$/;
export const SEVERITIES: MobileSeverity[] = ["critical", "high", "medium", "low", "suggestion"];
const ORDER: FindingCategory[] = ["confirmed", "usability", "manual", "visual"], SURE = { high: 0, medium: 1, low: 2 };
const isElement = (x: Place): x is Element => "attrs" in x;

type Read = { native: { file: Parsed; info: FileInfo }[]; project: Project; unread: MobileAuditResult["unread"]; others: string[]; nativewind: boolean };
function read(files: AuditFile[], tokens: Record<string, string>): Read {
  if (!files.length) throw new Error("Give at least one file to check.");
  if (files.length > LIMITS.files) throw new Error(`That's ${files.length} files. Check up to ${LIMITS.files} at a time.`);
  const unread: Read["unread"] = [], parsed: Parsed[] = [];
  for (const { path, content } of files) {
    if (/\.(css|scss|pcss|json)$/.test(path)) continue;
    if (!CODE.test(path) && /\.\w+$/.test(path)) { unread.push({ file: path, reason: "Only .jsx, .tsx, .js, .ts and .json files are read." }); continue; }
    if (content.length > LIMITS.characters) { unread.push({ file: path, reason: `It's longer than ${LIMITS.characters.toLocaleString("en")} characters.` }); continue; }
    try { parsed.push(parseFile(path, content)); } catch (error) { unread.push({ file: path, reason: `The code couldn't be read: ${(error as Error).message.split("\n")[0]}` }); }
  }
  // A bare piece of JSX was wrapped to be read, so the project gets the wrapped text too.
  const project = new Project([...parsed.map((p) => ({ path: p.path, content: p.source })), ...files.filter((f) => f.path.endsWith(".json"))], tokens);
  const only = new Set(files.filter((f) => f.lookup).map((f) => f.path)), native = parsed.filter((p) => isNativeFile(p) && !only.has(p.path)).flatMap((file) => { const module = project.modules.get(fold(file.path)); return module ? [{ file, info: { file, module, styles: new Styles(project, module, { os: "ios", scheme: "light" }) } }] : []; });
  const nativewind = files.some((f) => /nativewind/.test(f.content)) || files.some((f) => /tailwind\.config/.test(f.path));
  return { native, project, unread, others: parsed.filter((p) => !only.has(p.path) && !native.some((n) => n.file === p)).map((p) => p.path), nativewind };
}
const isScreen = (file: Parsed) => /(^|\/)(screens?|app|pages)\//i.test(file.path) && !/\/(components?|ui)\//i.test(file.path) || file.components.some((c) => /(Screen|Page)$/.test(c.name));

/** Reasons people wrote in the code, such as: // bluekit-ignore touch-target: the whole row reacts */
function ignores(file: Parsed) {
  const out: { rule: string; line: number | null; reason: string; at: number }[] = [];
  file.source.split("\n").forEach((text, i) => { const m = text.match(/bluekit-ignore(-file)?\s+([\w-]+)(?:\s*:\s*(.+?))?\s*(\*\/\}?)?\s*$/); if (m) out.push({ rule: m[2], line: m[1] ? null : i + 1, reason: (m[3] ?? "").replace(/\s*\*\/\}?\s*$/, "").trim(), at: i + 1 }); });
  return out;
}

export function auditMobile({ files, tokens = {}, config = {} }: MobileAuditInput): MobileAuditResult {
  for (const id of Object.keys(config.rules ?? {})) if (!(id in MOBILE_RULES)) throw new Error(`There's no mobile rule called ${id}. There are ${Object.keys(MOBILE_RULES).join(", ")}.`);
  const { native, project, unread, others, nativewind } = read(files, tokens), platforms = config.platforms?.length ? config.platforms : BOTH;
  const findings: MobileFinding[] = [], seen = new Map<string, MobileFinding>(), unresolved = new Map<string, MobileAuditResult["unresolved"][number] & { keys: Set<string> }>(), exceptions: MobileAuditResult["exceptions"] = [];
  const off = (id: MobileRuleId) => config.rules?.[id] === "off" || (MOBILE_RULES[id] as Rule).group === "slop" && config.antiSlop === false || (MOBILE_RULES[id] as Rule).group === "accessibility" && config.accessibility === false || (MOBILE_RULES[id] as Rule).group === "performance" && config.performance === false;

  const push = (id: MobileRuleId, file: Parsed | null, at: { line: number; column: number; where: string; evidence: string }, draft: Draft, os?: Mode["os"]) => {
    if (off(id)) return;
    const r = MOBILE_RULES[id] as Rule, path = file?.path ?? at.where, set = config.rules?.[id];
    const skip = file && ignores(file).find((x) => x.rule === id && x.reason && (x.line === null || x.line === at.line || x.line === at.line - 1));
    if (skip) { if (!exceptions.some((e) => e.rule === id && e.file === path && e.line === at.line)) exceptions.push({ rule: id, file: path, line: at.line, reason: skip.reason }); return; }
    const key = `${id}|${path}|${at.line}|${at.column}|${draft.issue}`, have = seen.get(key);
    if (have) { if (os && !have.platforms.includes(os) && !draft.platforms) have.platforms = BOTH.filter((o) => o === os || have.platforms.includes(o)); return; }
    const ref = r.ref ? referenceById(r.ref)! : null, evidence = draft.evidence ?? at.evidence;
    const f: MobileFinding = {
      id: "", rule: id, topic: r.topic, category: draft.category ?? r.category, severity: (set && set !== "off" ? set : draft.severity ?? r.severity) as MobileSeverity, confidence: draft.confidence ?? r.confidence, evidenceType: draft.evidenceType ?? r.evidence,
      platforms: draft.platforms ?? (os ? [os] : platforms), file: path, line: at.line, column: at.column, where: draft.where ?? at.where, issue: draft.issue, evidence, explanation: draft.explanation ?? r.explanation, recommendation: draft.recommendation ?? r.recommendation,
      ...(draft.after && draft.after !== evidence ? { before: evidence, after: draft.after } : {}), verify: Boolean(r.verify) || (draft.category ?? r.category) === "manual", ...(r.verify ? { how: r.verify } : {}),
      principle: r.principle, reference: draft.reference ?? (ref ? { title: `${ref.title}, ${ref.source}`, url: ref.url } : { title: "BlueKit design guidance. A judgement, not a standard." }),
    };
    seen.set(key, f); findings.push(f);
  };

  for (const { file, info } of native) {
    const screen = isScreen(file);
    for (const { run, modes } of CHECKS) {
      const list: Mode[] = modes === "one" ? [{ os: platforms[0], scheme: "light" }] : platforms.flatMap((os) => (modes === "os" ? [{ os, scheme: "light" as const }] : [{ os, scheme: "light" as const }, { os, scheme: "dark" as const }]));
      const light = new Set<string>();
      for (const mode of list) {
        const styles = new Styles(project, info.module, mode);
        const ctx: Ctx = {
          file, module: info.module, project, styles, config, platforms, nativewind, screen,
          report: (rule, at, draft) => {
            const place = isElement(at) ? { line: at.line, column: at.column, where: at.component?.name ?? "This file", evidence: tag(ctx, at) } : { line: (at as Node).loc.start.line, column: (at as Node).loc.start.column + 1, where: file.components.filter((c) => c.node.start <= (at as Node).start && c.node.end >= (at as Node).end).at(-1)?.name ?? "This file", evidence: info.module.source.slice((at as Node).start, (at as Node).end).slice(0, 200) };
            // The same colours in both modes are one problem.
            if (rule === "contrast") { const k = `${place.line}|${place.column}|${draft.issue.replace(" in dark mode", "")}`; if (mode.scheme === "light") light.add(k); else if (light.has(k)) return; }
            push(rule, file, place, draft, modes === "one" ? undefined : mode.os);
          },
          unresolved: (what, at, code) => { const u = unresolved.get(what) ?? { what, places: 0, example: { file: file.path, line: at.line, code: code.replace(/\s+/g, " ").slice(0, 120) }, keys: new Set<string>() }, k = `${file.path}:${at.line}:${at.column}`; if (!u.keys.has(k)) { u.keys.add(k); u.places++; } unresolved.set(what, u); },
        };
        run(ctx);
      }
    }
  }

  const infos = native.map((n) => n.info), themes = findThemes(project), m = measure(infos);
  appWide(infos, themes, m, push);

  // The same problem in the same words, or one that's fixed in one place, is one finding with a list of places.
  const merged = new Map<string, MobileFinding>();
  for (const f of findings) { const key = (MOBILE_RULES[f.rule as MobileRuleId] as Rule).together ? `${f.rule}|${f.category}` : `${f.rule}|${f.category}|${f.issue}|${f.evidence}`, one = merged.get(key); if (one) (one.alsoAt ??= []).push({ file: f.file, line: f.line }); else merged.set(key, f); }
  const list = [...merged.values()].sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity) || ORDER.indexOf(a.category) - ORDER.indexOf(b.category) || SURE[a.confidence] - SURE[b.confidence]);
  list.forEach((f, i) => { f.id = `M${i + 1}`; });
  const count = <T extends string>(keys: T[], by: (f: MobileFinding) => T) => Object.fromEntries(keys.map((k) => [k, list.filter((f) => by(f) === k).length])) as Record<T, number>;
  const counts = count(ORDER, (f) => f.category), severities = count(SEVERITIES, (f) => f.severity), loose = [...unresolved.values()].map(({ keys, ...u }) => { void keys; return u; }).sort((a, b) => b.places - a.places);
  const elements = native.reduce((n, x) => n + x.file.elements.length, 0);
  return {
    kind: "react-native", findings: list, counts, severities, strengths: strengths(infos, list, themes), unread, unresolved: loose, exceptions,
    limits: [
      "Only the code was read. The app wasn't opened, so its look, its layout and how it feels weren't checked.", ACCESSIBILITY_PROOF.device, ACCESSIBILITY_PROOF.promise, PERFORMANCE_NOTE,
      ...(others.length ? [`${others.length} ${others.length === 1 ? "file isn't a React Native screen, so it was" : "files aren't React Native screens, so they were"} only used to look up styles and values.`] : []),
      ...(loose.length ? [`${loose.reduce((n, u) => n + u.places, 0)} values couldn't be worked out from these files. They're listed under unresolved, and nothing was guessed. Add the theme and the shared components to check more.`] : []),
      ...(nativewind ? ["NativeWind classes were read at their default sizes. Changes in the Tailwind config weren't."] : []),
    ],
    checked: { files: native.length, elements, components: native.reduce((n, x) => n + x.file.components.length, 0), screens: native.filter((x) => isScreen(x.file)).length }, summary: summary(list, native.length, unread.length, loose.length, severities),
  };
}

function appWide(infos: FileInfo[], themes: ThemeFile[], m: Measured, push: (id: MobileRuleId, file: Parsed | null, at: { line: number; column: number; where: string; evidence: string }, draft: Draft) => void) {
  const fileOf = (path: string) => infos.find((i) => i.file.path === path)?.file ?? null, app = (use: { places: { file: string; line: number }[] } | undefined) => { const p = use?.places[0]; return { file: p ? fileOf(p.file) : null, at: { line: p?.line ?? 1, column: 1, where: "Whole app", evidence: "" } }; };
  const tokens = themes.flatMap((t) => Object.entries(t.colours).map(([k, v]) => ({ k: `${t.name}.${k}`, rgb: readColour(v)! }))).filter((t) => t.rgb.alpha === 1);
  if (themes.length) for (const info of infos) for (const h of handwritten(info, themes)) {
    const c = readColour(h.value)!; if (c.alpha === 0 || (c.alpha < 1 && c.rgb.every((n) => n === 0))) continue; // Shadows and dimmed backgrounds.
    const same = c.alpha === 1 ? tokens.find((t) => difference(t.rgb.rgb, c.rgb) < 0.012) : undefined, at = { line: h.line, column: h.column, where: info.file.path.split("/").at(-1)!, evidence: h.code };
    if (same) push("token-drift", info.file, at, { issue: `${h.value} is ${same.k} in the theme.` }); else push("loose-colours", info.file, at, { issue: `${h.value} isn't in the theme (${themes[0].file}).` });
  }
  const show = (uses: { value: string | number; uses: number }[], n = 14) => uses.slice(0, n).map((u) => u.value).join(", ");
  const steps = m.spacing.filter((u) => Number(u.value) > 2), odd = steps.filter((u) => Number(u.value) % 4 !== 0 && ![6, 10].includes(Number(u.value)));
  if (steps.length > 12 || (odd.length >= 4 && steps.length > 8)) { const w = app(odd[0] ?? steps.at(-1)); push("spacing-scale", w.file, w.at, { issue: `The app uses ${steps.length} different spaces${odd.length ? `, and ${odd.length} of them are unusual, such as ${show(odd, 4)}` : ""}.`, evidence: show([...steps].sort((a, b) => Number(a.value) - Number(b.value)), 24) }); }
  if (m.sizes.length > 9 || m.families.length > 3) { const w = app(m.sizes.at(-1)); push("type-variety", w.file, w.at, { issue: m.families.length > 3 ? `The app uses ${m.families.length} font families: ${show(m.families)}.` : `The app uses ${m.sizes.length} text sizes.`, evidence: show([...m.sizes].sort((a, b) => Number(a.value) - Number(b.value)), 20) }); }
  if (m.counts.texts >= 8 && m.counts.bold / m.counts.texts > 0.6) { const w = app(m.weights[0]); push("bold-everywhere", w.file, w.at, { issue: `${m.counts.bold} of ${m.counts.texts} texts are bold.` }); }
  if (m.counts.texts >= 8 && m.counts.centred / m.counts.texts > 0.7) { const w = app(m.sizes[0]); push("all-centred", w.file, w.at, { issue: `${m.counts.centred} of ${m.counts.texts} texts are centred.` }); }
  if (m.counts.corners >= 6 && m.counts.round / m.counts.corners > 0.6) { const w = app(m.radii[0]); push("large-radius", w.file, w.at, { issue: `${m.counts.round} of ${m.counts.corners} corners are 20 or rounder.`, evidence: show(m.radii) }); }
  if (m.icons.length > 1) { const w = app(m.icons[1]); push("icon-families", w.file, w.at, { issue: `The app uses ${m.icons.length} icon families: ${show(m.icons)}.` }); }
  const many = infos.flatMap((i) => i.file.elements.filter((e) => /Gradient$/.test(e.name)).map((e) => ({ file: i.file, e }))); if (many.length >= 4) push("stock-gradient", many[0].file, { line: many[0].e.line, column: 1, where: "Whole app", evidence: "" }, { issue: `There are ${many.length} gradients in these files.`, explanation: "One gradient can be a signature. This many are a habit, and text on them can't keep its contrast." });
  if (m.counts.sideways >= 4 && infos.some((i) => /i18n|useTranslation|expo-localization|react-intl|@lingui/.test(i.file.source))) for (const i of infos) { const line = i.file.source.split("\n").findIndex((l) => /\b(margin|padding)(Left|Right)\s*:/.test(l)); if (line >= 0) push("left-right", i.file, { line: line + 1, column: 1, where: "Whole app", evidence: i.file.source.split("\n")[line].trim().slice(0, 100) }, { issue: "This uses left and right for space." }); }
}

/** Only says what the code shows. */
function strengths(infos: FileInfo[], list: MobileFinding[], themes: ThemeFile[]): string[] {
  const all = infos.flatMap((i) => i.file.elements), has = (r: MobileRuleId) => list.some((f) => f.rule === r), source = infos.map((i) => i.file.source).join("\n"), out: string[] = [];
  const buttons = all.filter((e) => isPress(e)), iconOnly = buttons.filter((e) => e.attrs.has("accessibilityLabel") || e.attrs.has("aria-label"));
  if (buttons.length && !has("control-name")) out.push(iconOnly.length ? `No button without a name was found, and ${iconOnly.length} ${iconOnly.length === 1 ? "has its" : "have their"} own label.` : "No button without a name was found.");
  if (buttons.length && !has("control-role")) out.push("Buttons tell screen readers what they are.");
  if (all.some((e) => e.name === "TextInput") && !has("field-name")) out.push("Every field has a name.");
  if (themes.length && !has("loose-colours") && !has("token-drift")) out.push(`Colours come from the theme in ${themes[0].file}.`);
  if (/useSafeAreaInsets|react-native-safe-area-context/.test(source)) out.push("It reads the phone's safe areas.");
  if (/useReducedMotion|isReduceMotionEnabled/.test(source)) out.push("It checks the setting for less movement.");
  if (/useColorScheme/.test(source)) out.push("It follows the phone's light and dark setting.");
  if (/<(FlatList|SectionList|FlashList)\b/.test(source)) out.push("Lists draw only the rows that are visible.");
  if (/accessibilityLiveRegion|announceForAccessibility/.test(source)) out.push("Changes are announced to screen readers.");
  if (all.some((e) => /^(Animated\.)?Text$/.test(e.name)) && !has("font-scaling-off")) out.push("Text follows the size people chose on their phone.");
  return out;
}
function summary(list: MobileFinding[], files: number, unread: number, open: number, n: Record<MobileSeverity, number>) {
  if (!files) return unread ? "None of the files could be read, so nothing was checked." : "None of these files is a React Native screen, so nothing was checked.";
  const where = `${files} React Native ${files === 1 ? "file" : "files"} checked.${unread ? ` ${unread} couldn't be read.` : ""}`, left = open ? " Some values couldn't be worked out, so read unresolved too." : "";
  if (!list.length) return `${where} Nothing to fix was found in the code.${left} The app still has to be looked at on a device.`;
  const parts = SEVERITIES.filter((s) => n[s]).map((s) => `${n[s]} ${s}`).join(", "), top = list[0];
  return `${where} Found: ${parts}. ${["critical", "high", "medium"].includes(top.severity) ? `Start with ${top.file} line ${top.line}: ${top.issue}` : "None of them stops anyone from using the app."}${left}`;
}

/* ---------- The whole app ---------- */

export function auditConsistency({ files, tokens = {}, config = {} }: MobileAuditInput) {
  const { native, project, unread } = read(files, tokens);
  if (!native.length) throw new Error("None of these files is a React Native screen or component.");
  const infos = native.map((n) => n.info), themes = findThemes(project), m = measure(infos), top = <T>(l: T[], n = 10) => l.slice(0, n);
  const findings = auditMobile({ files, tokens, config }).findings.filter((f) => ["consistency"].includes(f.topic) || ["type-variety", "bold-everywhere", "large-radius", "nested-cards", "stock-gradient"].includes(f.rule));
  const merge: { what: string; now: string; suggest: string }[] = [];
  for (const n of m.nearColours) merge.push({ what: "Almost the same colour", now: n.colours.join(", "), suggest: `Keep ${n.colours[0]}, which is used most.` });
  if (m.buttons.length > 3) merge.push({ what: "Buttons", now: `${m.buttons.length} different looks`, suggest: "One Button component with a filled, a quiet and a plain style." });
  if (m.inputs.length > 1) merge.push({ what: "Fields", now: `${m.inputs.length} different looks`, suggest: "One Input component, with its label and error inside." });
  if (m.surfaces.length > 4) merge.push({ what: "Surfaces", now: `${m.surfaces.length} different boxes`, suggest: "One or two, and no box where space is enough." });
  if (m.radii.length > 4) merge.push({ what: "Corners", now: m.radii.map((r) => r.value).join(", "), suggest: "Two sizes, and a full circle." });
  if (m.shadows.length > 2) merge.push({ what: "Shadows", now: `${m.shadows.length} kinds`, suggest: "One, for things that are really above the page." });
  for (const t of m.terms) merge.push({ what: t.pair, now: t.places.map((p) => `“${p.words}” in ${p.file}`).join(", "), suggest: "If they mean the same, use one of them. If they don't, keep both." });
  for (const t of m.twice) merge.push({ what: `${t.name} exists ${t.places.length} times`, now: t.places.map((p) => p.file).join(", "), suggest: "Compare them. Share one if they do the same job." });
  return {
    summary: `${infos.length} files, ${m.colours.length} colours, ${m.sizes.length} text sizes, ${m.spacing.length} spaces and ${m.radii.length} corner sizes. ${merge.length ? `${merge.length} ${merge.length === 1 ? "thing" : "things"} could be brought together.` : "It's consistent already, so nothing needs to change."}`,
    colours: top(m.colours, 24), nearColours: top(m.nearColours), fontFamilies: m.families, textSizes: m.sizes, fontWeights: m.weights, spacing: top(m.spacing, 24), corners: m.radii, shadows: top(m.shadows), buttons: top(m.buttons), fields: top(m.inputs), surfaces: top(m.surfaces), icons: m.icons, navigation: m.navigation, motion: m.motion, words: m.terms, sameName: m.twice,
    merge, findings, existingTheme: themes.map((t) => ({ file: t.file, name: t.name, colours: Object.keys(t.colours).length })), proposedTheme: proposeTheme(m, themes),
    keep: ["Differences that are there on purpose, such as a focus screen or a celebration. Ask before you change them.", "The app's own names for tokens and components."],
    limits: ["Counted from the code in these files, in light mode on iOS. Styles that are only known when the app runs aren't in the numbers.", ...(unread.length ? [`${unread.length} files couldn't be read.`] : [])],
  };
}
/** A theme made from what the app already uses. It suggests names, and invents no colour. */
function proposeTheme(m: Measured, themes: ThemeFile[]) {
  if (themes.length) return { action: "extend", file: themes[0].file, note: `The app has a theme already. Add what's missing there, and don't start a second one.`, code: null };
  const by = (role: string) => m.colours.filter((c) => c.roles!.includes(role)).map((c) => String(c.value)), light = (h: string) => { const [r, g, b] = toRgb(h)!; return (r * 299 + g * 587 + b * 114) / 1000; }, strong = (h: string) => { const c = toRgb(h)!; return Math.max(...c) - Math.min(...c) > 70; };
  const text = by("text").filter((h) => !strong(h)), backs = by("background"), used = new Set<string>(), colours: Record<string, string> = {};
  const set = (name: string, value: string | undefined) => { if (value && !used.has(`${name}`)) { colours[name] = value; used.add(name); } };
  const pages = backs.filter((h) => !strong(h)), dark = pages.length > 0 && light(pages[0]) < 100, ink = text.filter((h) => (light(h) < 128) !== dark).sort((a, b) => (dark ? light(b) - light(a) : light(a) - light(b))).filter((h, i, all) => !i || difference(toRgb(h)!, toRgb(all[i - 1])!) > 0.06);
  set("background", pages[0]); set("surface", pages[1]); set("text", ink[0]); set("textSecondary", ink[1]); set("textMuted", ink[2]); set("primary", backs.find(strong) ?? by("text").find(strong)); set("onPrimary", text.find((h) => (light(h) >= 128) !== dark)); set("border", by("border")[0]);
  const grid = (list: { value: string | number; uses: number }[], want: number, min: number) => { const out: number[] = []; for (const u of list) { const v = Math.max(min, Math.round(Number(u.value) / 4) * 4 || min); if (!out.includes(v)) out.push(v); if (out.length === want) break; } return out.sort((a, b) => a - b); };
  const names = ["xs", "sm", "md", "lg", "xl", "xxl", "xxxl"], space = Object.fromEntries(grid(m.spacing, 7, 4).map((v, i) => [names[i], v])), corner = Object.fromEntries([...new Set(m.radii.slice(0, 3).map((r) => Number(r.value)))].sort((a, b) => a - b).map((v, i) => [["sm", "md", "lg"][i], v]));
  const sizes = [...m.sizes].slice(0, 7).map((s) => Number(s.value)).sort((a, b) => a - b), body = Number(m.sizes[0]?.value ?? 16), named: Record<string, number> = {};
  for (const z of sizes) named[z === body ? "body" : z < body ? (Object.keys(named).includes("caption") ? "bodySmall" : "caption") : !named.heading ? "heading" : !named.sectionTitle ? "sectionTitle" : !named.screenTitle ? "screenTitle" : "display"] = z;
  const block = (name: string, o: Record<string, unknown>) => `export const ${name} = {\n${Object.entries(o).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join("\n")}\n} as const;`;
  return { action: "create", file: "theme.ts", note: "Made from the values used most. Check each name against what the colour really does, and move one screen first.", code: [block("colors", colours), block("spacing", space), block("radius", corner), block("fontSize", named)].join("\n\n") + "\n" };
}
