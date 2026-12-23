import { score, toSet, words } from "../design/match.ts";
import { referenceById } from "../design/references.ts";
import { EVIDENCE } from "../design/types.ts";
import { accessibility, ACCESSIBILITY_PROOF } from "./accessibility.ts";
import { NEXT_CLICHES, slop, SLOP_NOTE, type Slop } from "./anti-slop.ts";
import { bloomIdeas } from "./bloom.ts";
import { colourGuides } from "./colours.ts";
import { appCategories, lookById, looks, type AppCategory, type Look } from "./directions.ts";
import { interaction } from "./interaction.ts";
import { layout } from "./layout.ts";
import { motionGuides } from "./motion.ts";
import { navigation, recommendNavigation } from "./navigation.ts";
import { performance, PERFORMANCE_NOTE } from "./performance.ts";
import { platforms, readTarget } from "./platforms/index.ts";
import { mobilePrinciples } from "./principles.ts";
import { MOBILE_REVIEW, statesFor } from "./review.ts";
import { screens, type Screen } from "./screens.ts";
import { spacing } from "./spacing.ts";
import { emotion } from "./states.ts";
import { generateMobileTheme } from "./theme.ts";
import { recommendTypography, typeDirections, typographyGuides } from "./typography.ts";
import { PROOF, TOPICS, type Guide, type MobileContext, type Topic } from "./types.ts";

export const guides: Guide[] = [...typographyGuides, ...colourGuides, ...spacing, ...layout, ...navigation, ...interaction, ...motionGuides, ...accessibility, ...performance, ...emotion];
const target = (input: Pick<MobileContext, "platform" | "framework">) => readTarget(input) ?? readTarget({ framework: "react-native" })!;
const cite = (ids: string[]) => [...new Set(ids)].map((id) => referenceById(id)!).map((r) => ({ id: r.id, title: r.title, source: r.source, url: r.url ?? null, status: r.status }));

/** “budget” and “accounting” both mean finance to the search, so they count once. */
const once = (tags: string[]) => [...new Set(tags.map((t) => words(t).join(" ")))];
const pick = <T extends { tags: string[]; name: string; id: string }>(text: string, list: T[], extra = "") => {
  const said = toSet(text), more = toSet(extra), exact = text.toLowerCase().trim(), raw = new Set(exact.match(/[a-z]+/g) ?? []);
  const best = list.map((item) => ({ item, points: (item.id === exact || item.name.toLowerCase() === exact ? 20 : 0) + score(said, once(item.tags)).points + score(more, once(item.tags)).points * 0.3 + item.tags.filter((t) => raw.has(t)).length * 0.6 })).sort((a, b) => b.points - a.points)[0];
  return best && best.points >= 2 ? best.item : undefined;
};
export const findCategory = (text = "", objective = ""): AppCategory | undefined => pick(text, appCategories, objective);
/** An objective alone often names a screen, such as “resume a goal”, but only counts a little. */
export const findScreen = (text = ""): Screen | undefined => { const said = text.toLowerCase().replace(/sign[\s-]?(in|up)/g, "login"); return pick(said, screens); };

function chooseLook(category: AppCategory | undefined, input: MobileContext): { look: Look; others: Look[]; because: string } {
  const say = `${input.aesthetic ?? ""} ${(input.personality ?? []).join(" ")}`.toLowerCase().replace(/[-_]/g, " "), who = input.audience ?? "";
  const own = category ? category.looks : ["native-quiet", "conversation", "workbench"];
  const ranked = looks.map((l) => {
    let points = l.tags.filter((t) => new RegExp(`\\b${t}`).test(say)).length * 3 + (own.includes(l.id) ? 2 - own.indexOf(l.id) * 0.5 : 0);
    if (say.includes(l.name.toLowerCase())) points += 20;
    if (/older|elder|low vision|patient/i.test(who) && l.id === "large-and-clear") points += 5;
    if (/child|kid|toddler/i.test(who) && l.id === "picture-book") points += 5;
    return { l, points };
  }).sort((a, b) => b.points - a.points);
  const named = ranked[0].l.tags.some((t) => new RegExp(`\\b${t}`).test(say));
  return { look: ranked[0].l, others: [...new Set([...ranked.slice(1).filter((r) => r.points > 0).map((r) => r.l), ...own.map((id) => lookById(id)!)])].filter((l) => l !== ranked[0].l).slice(0, 2), because: named ? "It's the closest to the look you described." : who && ranked[0].points >= 5 ? "It suits the people you described." : "Nobody described a look, so this is the first of three that suit this kind of app. Show the person all three before you choose." };
}

/** What an app or a screen should be like. It gives reasons and other ways, and never one answer for a whole kind of app. */
export function getMobileDirection(input: MobileContext) {
  const { appType = "", screenType = "", objective = "", audience = "", existingDesignTokens = {}, preserveBrand, checkAntiSlop = true, checkAccessibility = true, checkPerformance = true, detail = "concise" } = input;
  if (!`${appType}${screenType}${objective}`.trim()) throw new Error("Give an appType, a screenType or an objective.");
  const full = detail === "detailed", at = target(input), category = findCategory(appType, `${objective} ${appType}`), screen = findScreen(screenType) ?? (screenType ? undefined : findScreen(objective));
  const { look, others, because } = chooseLook(category, input), hasTokens = Object.keys(existingDesignTokens).length > 0, keep = preserveBrand ?? hasTokens;
  const density = input.density ?? category?.density ?? "medium", often = input.frequency === "many-times-a-day" || input.frequency === "daily";
  const typography = recommendTypography({ appType: category?.name ?? appType, personality: input.personality, aesthetic: `${input.aesthetic ?? ""} ${look.type}`, audience, density });
  let theme: ReturnType<typeof generateMobileTheme> | null = null;
  if (input.brandColor || hasTokens) try { theme = generateMobileTheme({ brandColor: input.brandColor, existingDesignTokens, scheme: look.scheme, mode: input.mode, preserveBrand: keep, typeDirection: look.type }); } catch { theme = null; }
  const describe = (l: Look) => ({ id: l.id, name: l.name, feels: l.feels, shape: l.shape, signature: l.signature, type: typeDirections.find((d) => d.id === l.type)!.name, colour: l.scheme, avoid: l.avoid });
  const both = toSet(appType, screenType, objective, audience, screen?.name, category?.name, (input.accessibilityNeeds ?? []).join(" "));
  const top = mobilePrinciples.map((p) => ({ p, points: score(both, p.tags).points })).sort((a, b) => b.points - a.points).slice(0, full ? 6 : 3).map(({ p }) => p);

  return {
    target: { platforms: at.os, framework: at.adapter.name, ...(at.assumed ? { assumed: "Nobody named a framework, so this uses React Native." } : {}), ...(at.adapter.supported ? {} : { note: at.adapter.covers }) },
    basedOn: { app: category?.name ?? "Not recognised, so this uses general advice", screen: screen?.name ?? (screenType ? "Not recognised" : "None given"), density, audience: audience || "Not given" },
    objective: { person: objective || screen?.purpose || category?.objective || "Ask what people come here to do.", ...(objective && category ? { usual: category.objective } : {}) },
    first: (screen ?? category)?.hierarchy ?? ["What people came for", "What they need to decide", "Everything else"],
    canGo: [...(category?.mistakes ?? []), ...(screen?.mistakes ?? [])].slice(0, full ? 8 : 4),
    ...(screen ? { screen: { purpose: screen.purpose, primaryAction: screen.primary, secondaryActions: screen.secondary, navigation: screen.navigation, interaction: screen.interaction } } : {}),
    look: keep && hasTokens ? { keep: "Keep the app's own colours, type and shapes. Use the direction below for order, density and wording only.", nearest: describe(look) } : { ...describe(look), because },
    otherLooks: others.map(describe),
    typography: keep && hasTokens ? { keep: "Keep the app's typeface.", sizes: typography.tokens } : { direction: typography.direction, fonts: typography.fonts, ...(full ? { tokens: typography.tokens, alternatives: typography.alternatives } : {}) },
    colour: { advice: category?.palette ?? "One accent for what can be tapped, and neutral colours for the rest.", ...(theme ? { theme: full ? theme.theme : { light: theme.theme.light, dark: theme.theme.dark }, notes: theme.notes } : { next: "Call generate_mobile_theme with the brand's colour for a palette with checked contrast." }) },
    navigation: { pattern: category?.navigation ?? "Three to five tabs if people switch often, or one stack.", ...(category?.tabs.length ? { examples: category.tabs, check: recommendNavigation({ destinations: category.tabs }).why } : {}), ios: at.os.includes("ios") ? platforms.ios.navigation.slice(0, full ? 7 : 3) : undefined, android: at.os.includes("android") ? platforms.android.navigation.slice(0, full ? 6 : 3) : undefined },
    parts: category?.components ?? [], motion: { advice: input.motion === "none" ? "None, as asked. Keep pressed states." : category?.motion ?? "Short feedback only.", ...(often ? { often: "People do this often, so keep it under 200 ms." } : {}) },
    tone: category?.tone ?? "Plain and specific.",
    states: statesFor(screen).slice(0, full ? 21 : 9),
    ...(checkAccessibility ? { accessibility: { do: [...(screen?.accessibility ?? []), ...(category?.accessibility ?? []), ...at.os.map((o) => `${platforms[o].name}: targets of ${platforms[o].target.recommended} ${platforms[o].unit}, and body text from ${platforms[o].text.body}. ${platforms[o].text.scale}`)], ...(input.accessibilityNeeds?.length ? { asked: input.accessibilityNeeds } : {}), proof: ACCESSIBILITY_PROOF.promise } } : {}),
    ...(checkAntiSlop ? { avoidGeneric: { here: category?.generic ?? [], alsoAvoid: NEXT_CLICHES.slice(0, 2), note: SLOP_NOTE } } : {}),
    ...(checkPerformance ? { performance: { watch: performance.filter((g) => (screen && /list|search|notif|analytics|calendar/.test(screen.id) ? ["long-lists", "images"] : ["startup", "effects"]).includes(g.id)).map((g) => `${g.title}. ${g.advice}`), note: PERFORMANCE_NOTE } } : {}),
    exceptions: category?.exceptions ?? "This is general advice. What you know about the people comes first.",
    principles: top.map((p) => ({ id: p.id, title: p.title, evidence: EVIDENCE[p.evidence].label, do: p.implementation[at.framework] ?? p.rationale })),
    ...(at.adapter.incompatible.length ? { notForNative: at.adapter.facts[0] } : {}),
    evidence: "The looks, typefaces and tone are judgements. Sizes, contrast and platform habits come from Apple, Google and the W3C.",
    next: ["Show the person the look and the two others, and let them choose.", "Build one screen first, and look at it on a device.", "Then call audit_ui with the files, and follow bluekit://mobile-review."],
  };
}

export type MobileGuidelinesInput = MobileContext & { useCase?: string; task?: string; topics?: Topic[]; limit?: number; known?: string[]; component?: string };
/** The principles, guides and habits that fit a task. */
export function getMobileGuidelines(input: MobileGuidelinesInput) {
  const { useCase = "", task = "", topics = [], known = [], detail = "concise" } = input, full = detail === "detailed", at = target(input);
  const asked = [useCase, task, input.appType, input.screenType, input.objective, input.audience, input.component, topics.map((t) => TOPICS[t]).join(" ")].filter(Boolean).join(" ");
  if (!asked.trim()) throw new Error("Give a useCase, a task, a screenType or topics.");
  const said = toSet(asked), limit = Math.max(1, Math.min(input.limit ?? (full ? 8 : 5), 40)), fits = (os: string[]) => os.some((o) => (at.os as string[]).includes(o));
  // A topic named in the words counts like one that was chosen.
  const meant = new Set<Topic>([...topics, ...(Object.keys(TOPICS) as Topic[]).filter((t) => words(TOPICS[t]).some((w) => w.length > 4 && said.has(w)))]);
  const g = guides.filter((x) => fits(x.platforms) && !known.includes(x.id) && (!topics.length || topics.includes(x.topic))).map((x) => ({ x, points: score(said, x.tags).points + (meant.has(x.topic) ? 2 : 0) })).filter((r) => r.points > 0).sort((a, b) => b.points - a.points);
  const p = mobilePrinciples.filter((x) => fits(x.platforms) && !known.includes(x.id)).map((x) => ({ x, points: score(said, x.tags).points })).sort((a, b) => b.points - a.points);
  const principles = (p[0]?.points ? p.filter((r) => r.points > 0) : p.filter((r) => ["mobile-hierarchy", "touch-target-size", "text-scaling"].includes(r.x.id))).slice(0, full ? 5 : 3).map((r) => r.x);
  const list = g.slice(0, limit).map((r) => r.x);
  const habits: Slop[] = input.checkAntiSlop === false ? [] : slop.map((x) => ({ x, points: score(said, [...x.tags, ...x.pattern.toLowerCase().split(/\W+/)]).points })).filter((r) => r.points > 0).sort((a, b) => b.points - a.points).slice(0, full ? 6 : 3).map((r) => r.x);
  const screen = findScreen(input.screenType ?? "") ?? findScreen(useCase);
  return {
    target: { platforms: at.os, framework: at.adapter.name, ...(at.adapter.supported ? {} : { note: at.adapter.covers }) },
    principles: principles.map((x) => ({ id: x.id, title: x.title, evidence: x.evidence, why: x.rationale, do: x.implementation[at.framework] ?? null, when: x.when, whenNot: x.whenNot, limit: x.limits[0], ...(full ? { explanation: x.explanation, good: x.good, poor: x.poor, exceptions: x.exceptions, related: x.related } : {}) })),
    guidance: list.map((x) => ({ id: x.id, topic: x.topic, title: x.title, do: x.advice, why: x.why, evidence: x.evidence, check: PROOF[x.proof], ...(x.how?.[at.framework] ? { how: x.how[at.framework] } : {}), ...(x.avoid ? { avoid: x.avoid } : {}), ...(x.platforms.length === 1 ? { only: x.platforms[0] } : {}) })),
    platforms: at.os.map((o) => ({ platform: platforms[o].name, targets: platforms[o].target.note, text: platforms[o].text.note, contrast: platforms[o].contrast })),
    ...(screen ? { screen: { name: screen.name, primaryAction: screen.primary, first: screen.hierarchy, mistakes: screen.mistakes, states: statesFor(screen).map((s) => s.name) } } : {}),
    ...(habits.length ? { genericHabits: habits.map((x) => ({ id: x.id, pattern: x.pattern, why: x.why, fineWhen: x.fineWhen, instead: x.instead, evidence: x.evidence })), genericNote: SLOP_NOTE } : {}),
    ...(at.adapter.incompatible.length ? { native: { facts: at.adapter.facts.slice(0, full ? 7 : 3), ...(full ? { insteadOfWeb: at.adapter.incompatible } : {}) } } : {}),
    references: cite([...principles.flatMap((x) => x.references), ...list.flatMap((x) => x.refs ?? [])]).slice(0, full ? 20 : 8),
    visualReview: { note: MOBILE_REVIEW.honesty, resource: "bluekit://mobile-review" },
    more: { remaining: Math.max(0, g.length - list.length), ids: g.slice(limit, limit + 8).map((r) => r.x.id), topics: Object.keys(TOPICS) },
  };
}

/** For recommend_components: BlueKit's components are for the web, so this gives the parts to build. */
export function recommendMobileParts({ useCase, requirements = [], platform, framework }: { useCase: string; requirements?: string[]; platform?: string | string[]; framework?: string }) {
  const at = target({ platform, framework }), text = [useCase, ...requirements].join(" "), category = findCategory(text), screen = findScreen(text), said = toSet(text);
  const PARTS: [RegExp, string, string][] = [
    [/list|task|goal|item|feed|order|message|history/i, "A list", "FlatList with rows that are one Pressable each. Say what an empty list means."], [/form|edit|add|create|login|sign|field|search/i, "Fields", "TextInput with a visible label, the right keyboard and autofill. One Input component for the app."],
    [/choos|option|filter|sort|pick/i, "A choice", "A segmented control for two to four options, or one sheet for more."], [/toggle|setting|on and off|notif/i, "A switch", "React Native's Switch, with a label that says what's on."],
    [/progress|track|goal|percent/i, "Progress", "A plain bar with its value in words. accessibilityRole=\"progressbar\"."], [/timer|focus|countdown|session/i, "A timer", "Work out the time from when it started. Figures of equal width."],
    [/delet|remov|confirm/i, "Undo or a question", "Undo for things that can come back. Alert.alert for things that can't."], [/date|day|calendar|schedule/i, "A date", "The system's date picker, before you build one."], [/save|send|submit|start|resume|finish/i, "A main button", "One filled Pressable with a pressed and a busy state."], [/photo|image|picture/i, "Pictures", "A fixed shape, so nothing jumps when they load."],
  ];
  const parts = PARTS.filter(([t]) => t.test(text)).map(([, part, how]) => ({ part, how }));
  return {
    recommended: [], native: { note: `${at.adapter.facts[0] ?? at.adapter.covers} So there's nothing to install from BlueKit here.`, parts: parts.length ? parts : [{ part: "The app's own components", how: "Use what the project has before building anything new." }] },
    ...(screen ? { screen: { name: screen.name, primaryAction: screen.primary, first: screen.hierarchy, interaction: screen.interaction } } : {}), ...(category ? { usualParts: category.components } : {}),
    ...(bloomIdeas.some((b) => b.tags.some((t) => t.length > 6 && said.has(t))) ? { bloom: "Call recommend_bloom with platform react-native for how to build a drawn version." } : {}),
    states: statesFor(screen).slice(0, 8), keep: "If the project already has a component that does the job, keep it.",
    webReference: "To see the wording and states of a web version, call search_blocks or search_components. Read it. Don't import it.",
  };
}
