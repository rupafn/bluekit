import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { auditUi, principleById, principles, referenceById } from "../src/intelligence/design/index.ts";
import { EVIDENCE } from "../src/intelligence/design/types.ts";
import * as m from "../src/intelligence/mobile/index.ts";
import { checkPairs } from "../src/intelligence/mobile/colours.ts";
import { ROLES } from "../src/intelligence/mobile/typography.ts";
import { readForAudit } from "../src/workspace.ts";
import * as f from "./fixtures/mobile.ts";

const rulesOf = (files: { path: string; content: string }[], config = {}) => m.auditMobile({ files, config }).findings.map((x) => x.rule);
const rn = (body: string, extra = "") => ({ path: "src/Part.tsx", content: `import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";\n${extra}\nexport function Part(props) { const { onPress, style, selected } = props; return ${body}; }` });
const everyWord = (x: unknown): string => JSON.stringify(x);

/* ---------- Knowledge ---------- */

test("mobile: every principle is complete, and points to things that exist", () => {
  assert.equal(new Set(m.mobilePrinciples.map((p) => p.id)).size, m.mobilePrinciples.length); assert.ok(m.mobilePrinciples.length >= 28);
  for (const p of m.mobilePrinciples) {
    for (const k of ["title", "explanation", "rationale"] as const) assert.ok(p[k].length > 10, `${p.id}: ${k}`);
    for (const k of ["when", "whenNot", "limits", "exceptions", "related", "platforms"] as const) assert.ok(p[k].length, `${p.id}: ${k}`);
    assert.ok(p.evidence in EVIDENCE && p.implementation["react-native"] && p.good.code && p.poor.code, p.id);
    for (const r of p.references) assert.ok(referenceById(r), `${p.id}: ${r}`);
    for (const r of p.related) assert.ok(m.mobilePrincipleById(r), `${p.id}: ${r}`);
    for (const r of p.rules) assert.ok(r in m.MOBILE_RULES, `${p.id}: ${r}`);
    if (p.base) assert.ok(principleById(p.base), p.id);
    if (p.evidence === "research") assert.ok(p.references.length, `${p.id} says research and names none.`);
  }
});
test("mobile: the established ideas are covered, and the shared ones aren't written twice", () => {
  const bases = m.mobilePrinciples.flatMap((p) => p.base ?? []);
  for (const id of ["fitts-law", "hick-hyman-law", "jakobs-law", "proximity", "cognitive-load", "recognition-over-recall", "progressive-disclosure", "visual-hierarchy", "affordances-signifiers", "feedback", "error-prevention", "consistency", "aesthetic-usability", "peak-end"]) assert.ok(bases.includes(id), id);
  for (const id of ["inclusive-design", "one-handed-use", "contextual-relevance", "mobile-control"]) assert.ok(m.mobilePrincipleById(id), id);
  for (const p of m.mobilePrinciples) assert.ok(!principles.some((x) => x.id === p.id), `${p.id} is in both lists.`);
});
test("mobile: guides, habits, directions and screens are complete", () => {
  assert.equal(new Set(m.guides.map((g) => g.id)).size, m.guides.length);
  for (const t of Object.keys(m.TOPICS).filter((x) => x !== "states")) assert.ok(m.guides.some((g) => g.topic === t), t);
  for (const g of m.guides) { for (const r of g.refs ?? []) assert.ok(referenceById(r), `${g.id}: ${r}`); for (const r of g.rules ?? []) assert.ok(r in m.MOBILE_RULES, `${g.id}: ${r}`); if (g.evidence === "research") assert.ok(g.refs?.length, g.id); }
  assert.equal(new Set(m.slop.map((s) => s.id)).size, m.slop.length); assert.ok(m.slop.length >= 70);
  for (const s of m.slop) { assert.ok(s.why && s.fineWhen && s.instead, s.id); if (s.rule) assert.ok(s.rule in m.MOBILE_RULES, `${s.id}: ${s.rule}`); }
  assert.equal(m.appCategories.length, 22); assert.equal(m.screens.length, 22); assert.equal(m.typeDirections.length, 13);
  for (const c of m.appCategories) { assert.equal(c.looks.length, 3, c.id); assert.ok(c.looks.every((l) => m.looks.some((x) => x.id === l)), c.id); for (const k of ["hierarchy", "components", "accessibility", "mistakes", "generic"] as const) assert.ok(c[k].length >= 2, `${c.id}: ${k}`); for (const k of ["objective", "navigation", "motion", "tone", "exceptions", "palette"] as const) assert.ok(c[k], `${c.id}: ${k}`); }
  for (const s of m.screens) { for (const k of ["purpose", "primary", "navigation", "interaction"] as const) assert.ok(s[k], `${s.id}: ${k}`); for (const k of ["hierarchy", "states", "accessibility", "mistakes", "review"] as const) assert.ok(s[k].length, `${s.id}: ${k}`); assert.ok(s.states.every((x) => x in m.STATES), s.id); }
  for (const r of Object.values(m.MOBILE_RULES)) { assert.ok(m.mobilePrincipleById(r.principle), r.title); if (r.ref) assert.ok(referenceById(r.ref), r.title); }
  for (const h of m.HARMFUL) for (const r of h.refs) assert.ok(referenceById(r), h.id);
  // Taste is never presented as something worse than a suggestion.
  for (const [id, r] of Object.entries(m.MOBILE_RULES)) if (r.evidence === "preference") assert.equal(r.severity, "suggestion", id);
});
test("mobile: only a named framework or phone means a native app", () => {
  assert.equal(m.readTarget({ platform: "web" }), null); assert.equal(m.readTarget({ platform: "mobile" }), null); assert.equal(m.readTarget({ platform: "responsive web on ios" }), null);
  assert.deepEqual(m.readTarget({ platform: ["ios", "android"], framework: "react-native" })!.os, ["ios", "android"]); assert.deepEqual(m.readTarget({ platform: "iOS" })!.os, ["ios"]); assert.equal(m.readTarget({ framework: "Expo" })!.framework, "react-native");
  const swift = m.getMobileDirection({ platform: "ios", framework: "SwiftUI", appType: "banking", screenType: "home" }); assert.equal(swift.target.framework, "SwiftUI"); assert.match(everyWord(swift.target), /no code advice or audit for SwiftUI yet/);
});

/* ---------- Recommendations ---------- */

test("mobile: directions differ between kinds of app, and always offer other looks", () => {
  const all = m.appCategories.map((c) => m.getMobileDirection({ framework: "react-native", appType: c.name }));
  for (const [i, d] of all.entries()) { assert.equal(d.basedOn.app, m.appCategories[i].name); assert.equal(d.otherLooks.length, 2, m.appCategories[i].id); }
  assert.equal(new Set(all.map((d) => everyWord(d.first))).size, 22); assert.ok(new Set(all.map((d) => (d.look as { id: string }).id)).size >= 9);
  const a = m.getMobileDirection({ appType: "habit tracker", aesthetic: "botanical" }), b = m.getMobileDirection({ appType: "habit tracker", aesthetic: "bold energetic" }); assert.notEqual((a.look as { id: string }).id, (b.look as { id: string }).id);
  for (const [said, want] of [["Mobile banking", "Banking"], ["Quran reading and prayer times", "Religious and spiritual"], ["phonics game for preschool", "Children's learning"], ["chatbot", "AI assistants"], ["running coach workout", "Fitness"]]) assert.equal(m.findCategory(said)?.name, want, said);
  assert.match(m.getMobileDirection({ appType: "pottery studio" }).basedOn.app, /Not recognised/);
  assert.throws(() => m.getMobileDirection({}), /appType/);
});
test("mobile: the direction for Steadily's Today screen fits what the app is for", () => {
  const d = m.getMobileDirection(f.steadily.direction), said = everyWord(d);
  assert.equal(d.basedOn.screen, "Today"); assert.match(d.first.join(" "), /open item.*rest of today.*Done/s); assert.match(d.screen!.primaryAction, /Go on with/); assert.match(d.screen!.interaction, /One tap starts it.*leave the list/s);
  assert.match(d.colour.advice, /calm/i); assert.match(d.tone, /doesn't cheer/); assert.match(d.canGo.join(" "), /Red|red/); assert.deepEqual(d.navigation.examples, ["Today", "Goals", "Progress"]); assert.ok(d.states.some((s) => s.state === "returning") && d.states.some((s) => s.state === "interrupted"));
  assert.ok(d.accessibility!.do.some((x) => /44 pt/.test(x)) && d.accessibility!.do.some((x) => /48 dp/.test(x))); assert.doesNotMatch(said, /confetti for|streak bonus/i);
  const back = m.getMobileGuidelines({ framework: "react-native", useCase: "Coming back after inactivity without guilt", topics: ["emotion"] }); assert.ok(back.guidance.some((g) => g.id === "welcome-back")); assert.ok(back.principles.some((p) => p.id === "guilt-free-return"));
  assert.match(m.recommendMobileMotion({ request: "finishing a goal", appType: "productivity", frequency: "many-times-a-day" }).purpose, /state|success/i);
  assert.equal(m.recommendMobileBloom({ request: "a subtle botanical checkbox for finished goals" }).ideas[0].id, "botanical-checkbox");
  const found = rulesOf([f.steadily.tempting]); for (const r of ["contrast", "pressure-words", "stock-phrases", "touch-target", "control-role"]) assert.ok(found.includes(r), r);
  assert.deepEqual(rulesOf(f.steadily.good), []);
});
test("mobile: advice never sends anyone to web code", () => {
  const web = /<div|<button|className=|document\.|window\.|localStorage|:hover|@keyframes|var\(--|npx shadcn|framer-motion|get_component\b/;
  const answers: unknown[] = [
    ...m.appCategories.map((c) => m.getMobileDirection({ framework: "react-native", appType: c.name, detail: "detailed" })), ...m.screens.map((s) => m.getMobileGuidelines({ framework: "react-native", screenType: s.name, useCase: s.name, limit: 40 })),
    ...m.screens.map((s) => m.recommendMobileParts({ useCase: s.name })), ...["tap a button", "confetti", "progress ring", "open a sheet", "floating background"].map((request) => m.recommendMobileMotion({ request })), m.recommendMobileBloom({ request: "bloom garden" }), m.generateMobileTheme({ brandColor: "#3F5F4B" }).code, m.mobilePrinciples.map((p) => [p.good, p.implementation]), m.guides.map((g) => g.how),
  ];
  for (const a of answers) assert.doesNotMatch(everyWord(a), web);
  assert.deepEqual(m.recommendMobileParts({ useCase: "settings" }).recommended, []); assert.match(m.recommendMobileMotion({ request: "tap" }).notForNative, /none of them works in React Native/);
});
test("mobile: Bloom says what's a concept, and never guesses from gender", () => {
  const plan = m.recommendMobileBloom({ request: "a habit app for women" }); assert.equal(plan.verdict, "ask first"); assert.equal(plan.ideas.length, 0);
  assert.ok(m.bloomIdeas.every((i) => i.status === "concept" && i.still && i.accessible)); assert.match(m.recommendMobileBloom({ request: "porcelain tea timer" }).status, /no native Bloom components/);
  const t = m.bloomNativeTheme("porcelain"); assert.ok(t.contrast.text >= 4.5 && t.contrast.button >= 4.5); assert.match(t.code, /export const light/); assert.throws(() => m.bloomNativeTheme("neon"), /There are soft-editorial/);
  assert.notEqual(m.recommendTypography({ audience: "young women", appType: "journal" }).direction.id, "feminine"); assert.equal(m.recommendTypography({ aesthetic: "feminine" }).direction.id, "feminine");
});
test("mobile: type follows the app, the languages and the brand", () => {
  for (const d of m.typeDirections) for (const font of [d.display, d.body, d.numeric]) if (font) assert.ok(font in m.FONTS, `${d.id}: ${font}`);
  const t = m.recommendTypography({ appType: "finance" }); assert.equal(t.direction.id, "data"); for (const r of ROLES) { const x = t.tokens[r]; assert.ok(x.fontSize >= 13 && x.lineHeight >= x.fontSize * 1.15 && x.fontWeight && typeof x.letterSpacing === "number", r); }
  const ru = m.recommendTypography({ aesthetic: "friendly", languages: ["Russian"] }); assert.notEqual(ru.direction.id, "friendly"); assert.ok(ru.languages.covered);
  assert.ok(m.recommendTypography({ appType: "news", languages: ["Arabic"] }).fonts[0].family.includes("platform"));
  assert.equal(m.recommendTypography({ currentFont: "Kollektif", preserveBrand: true }).tokens.body.fontFamily, "Kollektif");
  for (const d of m.typeDirections) assert.doesNotMatch(`${d.display} ${d.body}`, /inter\b|roboto|poppins|montserrat|manrope|jakarta|geist/i);
});
test("mobile: palettes can be read in light and dark, for any brand colour", () => {
  for (const brandColor of ["#3F5F4B", "#CD9FCC", "#0A014F", "#F5D880", "#E8590C", "#1D4ED8", "#111111", "#D42A2A"]) for (const scheme of Object.keys(m.SCHEMES) as (keyof typeof m.SCHEMES)[]) {
    const p = m.makePalette({ brandColor, scheme });
    for (const mode of ["light", "dark"] as const) for (const c of checkPairs(p.colours[mode]!)) if (!c.passes) { assert.equal(`${c.text} ${c.on}`, "primary background", `${brandColor} ${scheme} ${mode}`); assert.ok(p.notes.some((n) => /Give the button a border/.test(n))); }
  }
  assert.ok(m.makePalette({ brandColor: "#3F5F4B" }).notes.some((n) => /look alike/.test(n))); assert.throws(() => m.makePalette({ brandColor: "sort of green" }), /can read/);
  // An orange brand doesn't turn the page cream.
  const page = m.makePalette({ brandColor: "#E8590C" }).colours.light!.background, [r, , b] = [1, 3, 5].map((i) => parseInt(page.slice(i, i + 2), 16)); assert.ok(r - b < 6, page);
});
test("mobile: the theme file is real React Native code, and the audit can read it", () => {
  const t = m.generateMobileTheme({ brandColor: "#3F5F4B", appType: "habit tracker", personality: ["friendly"] });
  assert.match(t.code, /useColorScheme/); assert.doesNotMatch(t.code, /var\(|\.css/); assert.ok(t.contrast.light!.checked > 40 && t.contrast.light!.passed === t.contrast.light!.checked);
  const screen = { path: "src/Hello.tsx", content: `import { StyleSheet, Text, View } from "react-native"; import { type, useColors } from "./theme"; export function HelloScreen() { const c = useColors(); return <View style={{ flex: 1, backgroundColor: c.background }}><Text style={[type.body, { color: c.divider }]}>Hello</Text></View>; }` };
  const found = m.auditMobile({ files: [{ path: "src/theme.ts", content: t.code }, screen] }).findings.filter((x) => x.rule === "contrast"); assert.equal(found.length, 2); assert.match(found[1].issue + found[0].issue, /in dark mode/);
  assert.equal(m.generateMobileTheme({ existingDesignTokens: { "brand": "#1D4ED8" } }).palette.brand, "#1D4ED8"); assert.throws(() => m.generateMobileTheme({}), /it would be a guess/);
  assert.doesNotMatch(m.generateMobileTheme({ brandColor: "#1D4ED8", language: "js" }).code, /as const|: Colors|export type/);
});
test("mobile: navigation follows what the app contains", () => {
  assert.equal(m.recommendNavigation({ destinations: ["Today", "Goals", "Progress"] }).pattern, "tabs"); assert.equal(m.recommendNavigation({ destinations: ["Notes"] }).pattern, "stack"); assert.equal(m.recommendNavigation({ destinations: "a b c d e f g".split(" ") }).pattern, "tabs-and-list");
  assert.deepEqual(m.recommendNavigation({ destinations: ["Goals", "Explore", "Hub"] }).names.map((n) => n.label), ["Explore", "Hub"]);
});

/* ---------- Audit ---------- */

test("mobile audit: finds what's wrong in a screen made from a template", () => {
  const r = m.auditMobile({ files: [f.poorScreen] }), rules = r.findings.map((x) => x.rule);
  for (const id of ["control-name", "control-role", "font-scaling-off", "touch-target", "contrast", "field-name", "field-autofill", "timer-cleanup", "tiny-text", "old-safe-area", "modal-close", "endless-motion", "fixed-screen-size", "text-clipping", "keyboard-cover", "invented-proof", "press-feedback", "pressure-words", "unbounded-list", "nested-cards", "stock-phrases", "large-heading", "default-font", "uppercase-labels", "stock-gradient"]) assert.ok(rules.includes(id), id);
  assert.equal(r.findings[0].severity, "critical"); assert.match(r.summary, /Start with src\/home\/HomeScreen\.tsx/);
  for (const x of r.findings) {
    for (const k of ["id", "rule", "topic", "category", "severity", "confidence", "evidenceType", "file", "where", "issue", "explanation", "recommendation", "principle"] as const) assert.ok(x[k], `${x.rule}: ${k}`);
    assert.ok(x.line > 0 && x.platforms.length && typeof x.verify === "boolean" && x.reference.title, x.rule);
    if (["convention", "preference", "heuristic"].includes(x.evidenceType)) assert.notEqual(x.severity, "critical", x.rule); if (x.evidenceType === "preference") assert.equal(x.severity, "suggestion", x.rule);
  }
  assert.ok(r.unresolved.some((u) => /gradient/.test(u.what)), "Text on the gradient isn't guessed."); assert.ok(r.limits.some((l) => /doesn't mean that the app is accessible/.test(l)));
});
test("mobile audit: leaves good, native and deliberately drawn screens alone", () => {
  for (const files of [[f.theme, f.goodScreen], [f.bloomScreen], [f.nativeSettings]]) assert.deepEqual(m.auditMobile({ files }).findings.map((x) => `${x.rule}: ${x.issue}`), []);
  const good = m.auditMobile({ files: [f.theme, f.goodScreen] }); assert.equal(good.unresolved.length, 0); assert.match(good.strengths.join(" "), /safe areas.*light and dark/s); assert.match(good.summary, /still has to be looked at on a device/);
});
test("mobile audit: JavaScript, Platform.select and one platform", () => {
  const r = m.auditMobile({ files: [f.bareJs] }), low = r.findings.find((x) => x.rule === "contrast")!; assert.deepEqual(low.platforms, ["android"]); assert.ok(r.findings.some((x) => x.rule === "touch-target" && x.platforms.join() === "android" && /36/.test(x.issue)));
  assert.equal(rulesOf([f.bareJs], { platforms: ["ios"] }).length, 0);
});
test("mobile audit: NativeWind classes, with dark mode", () => {
  const r = m.auditMobile({ files: [f.nativewind] }).findings; assert.ok(r.some((x) => x.rule === "contrast" && /#D1D5DB/.test(x.issue))); assert.ok(r.some((x) => x.rule === "contrast" && /#FFFFFF on #FFFFFF.*in dark mode/.test(x.issue))); assert.ok(r.some((x) => x.rule === "touch-target")); assert.ok(!r.some((x) => x.rule === "web-only"));
});
test("mobile audit: what can't be known is listed, and never invented", () => {
  const r = m.auditMobile({ files: [f.unknownStyles] }); assert.ok(!r.findings.some((x) => ["contrast", "touch-target"].includes(x.rule))); assert.ok(r.unresolved.length >= 2); assert.equal(r.unresolved[0].example.file, "src/Card.tsx"); assert.match(r.summary, /couldn't be worked out/);
  const spread = m.auditMobile({ files: [rn(`<Pressable {...props} onPress={onPress}><X /></Pressable>`, `import { X } from "lucide-react-native";`)] }); assert.ok(!spread.findings.some((x) => x.rule === "control-name"));
  assert.ok(!rulesOf([rn(`<Pressable accessibilityRole="button" onPress={onPress}><Label /></Pressable>`, `import { Label } from "./Label";`)]).includes("control-name"));
});
test("mobile audit: hitSlop, padding and children count towards a target", () => {
  const press = (p: string, kid = `<X size={24} />`) => m.auditMobile({ files: [rn(`<View><Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onPress} ${p}>${kid}</Pressable></View>`, `import { X } from "lucide-react-native";`)] }).findings.filter((x) => x.rule === "touch-target");
  assert.equal(press(`style={{ width: 24, height: 24 }} hitSlop={12}`).length, 0); assert.equal(press(`style={{ width: 24, height: 24 }} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}`).length, 0); assert.equal(press(`style={{ padding: 12 }}`).length, 0);
  assert.equal(press(`style={{ width: 20, height: 20 }}`)[0].severity, "high"); assert.match(press(`style={{ padding: 4 }}`)[0].issue, /about 32/); assert.equal(press(`style={{ width: 44, height: 44 }}`)[0].severity, "suggestion"); assert.equal(press(`style={style}`).length, 0); assert.equal(press(`style={{ height: "100%" }}`).length, 0);
});
test("mobile audit: conditions, disabled controls and large text", () => {
  const text = (style: string, wrap = "") => m.auditMobile({ files: [rn(`<View style={{ backgroundColor: ${wrap || `"#FFFFFF"`} }}><Text style={${style}}>Hello</Text></View>`)] }).findings.filter((x) => x.rule === "contrast");
  assert.equal(text(`{ color: "#949494" }`).length, 1); assert.equal(text(`{ color: "#949494", fontSize: 24 }`).length, 0); assert.equal(text(`{ color: "rgba(0,0,0,0.3)" }`).length, 1); assert.equal(text(`[{ color: "#949494" }, { color: "#111111" }]`).length, 0);
  assert.equal(text(`{ color: selected ? "#FFFFFF" : "#111111" }`, `selected ? "#111111" : "#FFFFFF"`).length, 0, "The two change together."); assert.equal(text(`{ color: selected ? "#FFFFFF" : "#111111" }`).length, 1);
  assert.ok(!rulesOf([rn(`<View style={{ backgroundColor: "#FFF" }}><Pressable accessibilityRole="button" disabled onPress={onPress} style={{ minHeight: 48 }}><Text style={{ color: "#BBB" }}>Later</Text></Pressable></View>`)]).includes("contrast"));
});
test("mobile audit: state, gestures, web code and tabs", () => {
  assert.ok(rulesOf([rn(`<Pressable accessibilityRole="tab" onPress={onPress} style={{ minHeight: 48, borderBottomWidth: selected ? 2 : 0 }}><Text>Week</Text></Pressable>`)]).includes("control-state")); assert.ok(!rulesOf([rn(`<Pressable accessibilityRole="tab" accessibilityState={{ selected }} onPress={onPress} style={{ minHeight: 48, borderBottomWidth: selected ? 2 : 0 }}><Text>Week</Text></Pressable>`)]).includes("control-state"));
  assert.ok(rulesOf([rn(`<Pressable accessibilityRole="button" onLongPress={onPress}><Text>Menu</Text></Pressable>`)]).includes("gesture-only")); assert.ok(rulesOf([rn(`<Swipeable renderRightActions={props.actions}><Text>Row</Text></Swipeable>`, `import Swipeable from "react-native-gesture-handler/Swipeable";`)]).includes("gesture-only"));
  assert.ok(rulesOf([rn(`<View><div>No</div></View>`)]).includes("web-only")); assert.ok(rulesOf([rn(`<View />`, `import { Button } from "bluekit/button";`)]).includes("web-only")); assert.ok(!rulesOf([{ path: "src/Thing.web.tsx", content: `import { View } from "react-native"; export const T = () => <div><View /></div>;` }]).length);
  const six = rulesOf([f.tabs(6)]); for (const r of ["many-tabs", "tab-labels", "emoji-icons"]) assert.ok(six.includes(r), r); assert.ok(!rulesOf([f.tabs(5)]).includes("many-tabs"), "A hidden tab doesn't count.");
});
test("mobile audit: rules can be changed, and exceptions need a reason", () => {
  assert.ok(!rulesOf([f.poorScreen], { rules: { "touch-target": "off" } }).includes("touch-target")); assert.ok(m.auditMobile({ files: [f.poorScreen], config: { rules: { contrast: "low" } } }).findings.filter((x) => x.rule === "contrast").every((x) => x.severity === "low"));
  assert.throws(() => m.auditMobile({ files: [f.poorScreen], config: { rules: { nope: "off" } } }), /no mobile rule called nope/);
  const plain = rulesOf([f.poorScreen], { antiSlop: false }); assert.ok(!plain.includes("stock-gradient") && plain.includes("control-name")); assert.ok(!rulesOf([f.poorScreen], { accessibility: false }).includes("contrast"));
  const small = (note: string) => m.auditMobile({ files: [rn(`<View>\n${note}\n<Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onPress} style={{ width: 20, height: 20 }} />\n</View>`)] });
  const ok = small(`{/* bluekit-ignore touch-target: the whole row reacts too */}`); assert.ok(!ok.findings.some((x) => x.rule === "touch-target")); assert.equal(ok.exceptions[0].reason, "the whole row reacts too"); assert.ok(small(`{/* bluekit-ignore touch-target */}`).findings.some((x) => x.rule === "touch-target"));
});
test("mobile audit: native code never passes the web rules, and web code still gets them", () => {
  const web = auditUi({ files: [f.poorScreen] }); assert.equal(web.checked.files, 0); assert.match(web.unread[0].reason, /This is React Native/); assert.doesNotMatch(web.summary, /Nothing to fix/);
  const page = { path: "src/Page.tsx", content: `export function Page() { return <main><img src="/a.png" /></main>; }` };
  const both = m.auditAny({ files: [page, f.poorScreen] }); assert.equal(both.web!.findings[0].rule, "image-alt"); assert.equal(both.mobile!.checked.files, 1); assert.equal(m.auditAny({ files: [page] }).mobile, null); assert.equal(m.auditAny({ files: [f.theme, f.goodScreen] }).web, null);
  assert.deepEqual(m.auditAny({ files: [page] }).web, auditUi({ files: [page] }));
});
test("mobile audit: compares screens, and proposes a theme only if there is none", () => {
  const r = m.auditConsistency({ files: [f.poorScreen, f.nativeSettings, f.bloomScreen] }); assert.ok(r.colours[0].uses >= 1 && r.colours[0].roles && r.textSizes.length && r.spacing.length); assert.equal(r.proposedTheme.action, "create"); assert.match(r.proposedTheme.code!, /export const colors/);
  const own = m.auditConsistency({ files: [f.theme, f.goodScreen, f.poorScreen] }); assert.equal(own.proposedTheme.action, "extend"); assert.equal(own.proposedTheme.file, "src/ui/colors.ts"); assert.ok(own.findings.some((x) => x.rule === "token-drift")); assert.throws(() => m.auditConsistency({ files: [{ path: "a.ts", content: "export const a = 1" }] }), /None of these files/);
});
test("mobile: the plan fixes barriers first, and may say to change nothing", () => {
  const plan = m.suggestMobileImprovements({ files: [f.poorScreen], productType: "productivity", pageType: "home" }); assert.equal(plan.recommendations[0].rule, "control-name"); const looks = plan.recommendations.findIndex((r) => r.kind.startsWith("Optional")), fixes = plan.recommendations.map((r) => r.kind).lastIndexOf("Fix"); assert.ok(looks === -1 || looks > fixes); assert.ok(plan.checkByHand.length && plan.more > 0);
  assert.match(m.suggestMobileImprovements({ files: [f.theme, f.goodScreen] }).summary, /Nothing in the code needs changing/);
});
test("mobile: the visual review never claims to have looked", () => {
  assert.match(m.MOBILE_REVIEW.honesty, /if you only read its code/); const r = m.reviewScreen("today"); assert.equal(r.screen, "Today"); assert.ok(r.devices.length >= 6 && r.ask!.length); for (const s of ["loading", "offline", "large-text"]) assert.ok(r.states.some((x) => x.state === s), s);
});
test("mobile: reading a project follows imports to its theme", () => {
  const root = mkdtempSync(join(tmpdir(), "bluekit-native-")); for (const x of [f.theme, f.goodScreen, f.bareJs]) { mkdirSync(join(root, x.path, ".."), { recursive: true }); writeFileSync(join(root, x.path), x.content); } writeFileSync(join(root, "package.json"), "{}");
  const options = { roots: [root], maxFiles: 500, maxFileSize: 300_000, maxTotal: 5_000_000 } as Parameters<typeof readForAudit>[0];
  const { files } = readForAudit(options, ["src/today"], 45); assert.deepEqual(files.map((x) => [x.path, Boolean(x.lookup)]), [["src/today/TodayScreen.tsx", false], ["src/ui/colors.ts", true]]);
  const r = m.auditAny({ files }).mobile!; assert.equal(r.checked.files, 1); assert.equal(r.unresolved.length, 0); assert.ok(readForAudit(options, ["."], 45).files.some((x) => x.path === "App.js"));
});
