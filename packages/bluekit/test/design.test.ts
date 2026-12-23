import { test } from "node:test";
import { guides, MOBILE_RULES, mobilePrinciples, platforms } from "../src/intelligence/mobile/index.ts";
import assert from "node:assert/strict";
import { components, kinds } from "../src/catalog.ts";
import { EVIDENCE, getDesignDirection, getDesignGuidelines, guidanceText, principleById, principles, recommendComponents, referenceById, references, RULES } from "../src/intelligence/design/index.ts";

const REQUIRED = ["hick-hyman-law", "fitts-law", "cognitive-load", "millers-law", "recognition-over-recall", "progressive-disclosure", "proximity", "similarity", "common-region", "continuity", "figure-ground", "visual-hierarchy", "visual-balance", "nielsen-heuristics", "jakobs-law", "aesthetic-usability", "affordances-signifiers", "feedback", "error-prevention", "consistency", "goal-gradient", "peak-end", "choice-architecture", "wcag", "aria-practices"];

test("knowledge: all 25 principles are complete", () => {
  assert.deepEqual(principles.map((p) => p.id), REQUIRED);
  for (const p of principles) {
    for (const key of ["name", "category", "summary", "explanation", "application"] as const) assert.ok(p[key].length > 5, `${p.id} ${key}`);
    for (const key of ["contexts", "limitations", "exceptions", "recommended", "discouraged", "components", "references", "tags"] as const) assert.ok(p[key].length, `${p.id} ${key}`);
    assert.ok(p.evidence in EVIDENCE);
    assert.ok(p.good.code && p.good.note && p.poor.code && p.poor.note, p.id);
    for (const r of p.auditRules) assert.ok(r in RULES, `${p.id}: ${r}`);
    for (const c of p.components) assert.ok(c in kinds, `${p.id}: ${c}`);
  }
});
test("knowledge: every reference exists, is used, and says whether it was checked", () => {
  const used = new Set([...principles, ...mobilePrinciples].flatMap((p) => p.references).concat(guides.flatMap((g) => g.refs ?? []), Object.values(MOBILE_RULES).flatMap((r) => (r as { ref: string | null }).ref ?? []), Object.values(platforms).flatMap((p) => p.refs)));
  for (const id of used) assert.ok(referenceById(id), id);
  for (const r of references) {
    assert.ok(used.has(r.id), `${r.id} isn't used`);
    assert.ok(["verified", "partly-verified", "needs-verification"].includes(r.status) && r.note);
    if (r.url) assert.match(r.url, /^https:\/\//);
    if (r.doi) assert.match(r.doi, /^10\.\d{4,}\//);
    if (r.status !== "verified") assert.match(r.note, /confirm|wasn't|weren't/, r.id);
  }
  assert.equal(new Set(references.map((r) => r.id)).size, references.length);
});
test("knowledge: research isn't turned into made-up limits", () => {
  assert.match(principleById("millers-law")!.limitations.join(" "), /not a limit on how many items a menu/);
  assert.match(principleById("hick-hyman-law")!.limitations.join(" "), /nothing about the best number/);
  assert.match(principleById("fitts-law")!.limitations.join(" "), /no minimum size/);
  assert.match(principleById("cognitive-load")!.limitations.join(" "), /can't measure/);
  assert.equal(principleById("visual-balance")!.evidence, "preference");
  for (const p of principles) assert.doesNotMatch(`${p.summary} ${p.explanation} ${p.application}`, /scientifically proven|studies prove/i);
});
test("registry: every component has design data that points at real things", () => {
  assert.equal(Object.keys(kinds).length, 55);
  for (const [id, k] of Object.entries(kinds)) {
    for (const key of ["useCases", "avoid", "accessibility", "responsive", "variants", "principles", "states", "tags", "alternatives", "pairs", "mistakes"] as const) assert.ok(k[key].length, `${id} ${key}`);
    for (const p of k.principles) assert.ok(principleById(p), `${id}: ${p}`);
    for (const c of [...k.alternatives, ...k.pairs]) assert.ok(c in kinds && c !== id, `${id}: ${c}`);
    for (const v of k.variants) assert.equal(components.find((c) => c.id === v)?.kind, id);
    assert.ok(guidanceText(id).length < 1500, id);
  }
});
test("recommend: a settings page gets fitting components, with reasons", () => {
  const r = recommendComponents({ useCase: "Create a user settings page", requirements: ["Edit personal information", "Change password", "Manage notifications"] });
  const ids = r.recommended.map((x) => x.id);
  for (const id of ["input", "password-field", "switch", "action-button"]) assert.ok(ids.slice(0, 5).includes(id), id);
  assert.ok(r.recommended.every((x) => x.id in kinds && x.why.length && components.some((c) => c.id === x.install)));
  assert.deepEqual(r.hierarchy.find((h) => h.part === "Manage notifications")?.components, ["switch"]);
  assert.ok(r.states.length && r.principles.length && r.alternatives.every((a) => a.consider in kinds));
});
test("recommend: different pages get different answers, and the same page always gets the same one", () => {
  const first = (useCase: string) => recommendComponents({ useCase }).recommended.map((r) => r.id);
  assert.equal(first("Subscription pricing page")[0], "card");
  assert.ok(first("Log in page").includes("password-field"));
  assert.ok(first("Admin orders list with filters").includes("table"));
  assert.ok(first("Book an appointment").includes("calendar"));
  assert.deepEqual(first("Daily habit tracker"), first("Daily habit tracker"));
  assert.notDeepEqual(first("Food blog"), first("Developer documentation"));
});
test("recommend: says what's missing and never names a component that isn't there", () => {
  assert.equal(recommendComponents({ useCase: "Sales dashboard with charts" }).missing[0].what, "Charts");
  assert.ok(recommendComponents({ useCase: "Editor", requirements: ["Quantum flux capacitor"] }).missing.some((m) => /Quantum/.test(m.what)));
  assert.throws(() => recommendComponents({ useCase: " " }));
});
test("guidelines: fit the context, keep to the limit and skip what's known", () => {
  const g = getDesignGuidelines({ useCase: "Subscription pricing page", audience: "small business owners", productType: "SaaS" });
  assert.equal(g.principles[0].id, "choice-architecture");
  assert.ok(g.principles.length <= 4 && g.references.length && JSON.stringify(g).length < 6500, String(JSON.stringify(g).length));
  assert.ok(g.principles.every((p) => p.limit && p.evidence));
  assert.ok(!getDesignGuidelines({ useCase: "Subscription pricing page", known: ["choice-architecture"] }).principles.some((p) => p.id === "choice-architecture"));
  assert.ok(JSON.stringify(getDesignGuidelines({ useCase: "Pricing", detailLevel: "detailed" })).length > JSON.stringify(getDesignGuidelines({ useCase: "Pricing" })).length);
  assert.ok(getDesignGuidelines({ component: "solid-button" }).principles.length);
  assert.match(getDesignGuidelines({ useCase: "xyzzy" }).note!, /Nothing matched/);
  assert.throws(() => getDesignGuidelines({ component: "hologram", useCase: "" }), /no component called/);
  assert.throws(() => getDesignGuidelines({}), /Give a useCase/);
});
test("direction: depends on the product, the audience and the tone", () => {
  const all = ["Fintech ledger", "Habit tracker", "Fashion shop", "API documentation", "Clinic portal", "Food blog", "Pottery studio booking"].map((productType) => getDesignDirection({ productType }));
  for (const key of ["direction", "why"] as const) assert.equal(new Set(all.map((d) => JSON.stringify(d[key]))).size, all.length, key);
  assert.equal(new Set(all.map((d) => JSON.stringify(d.typography))).size, all.length);
  assert.equal(getDesignDirection({ productType: "Fintech ledger" }).density.level, "high");
  assert.equal(getDesignDirection({ productType: "Clinic portal", audience: "Older patients" }).density.level, "low");
  assert.notDeepEqual(getDesignDirection({ productType: "Habit tracker", tone: ["calm"] }).color, getDesignDirection({ productType: "Habit tracker", tone: ["energetic"] }).color);
  assert.match(getDesignDirection({ productType: "zzz" }).basedOn.product, /Not recognised/);
  assert.throws(() => getDesignDirection({}));
});
test("direction: keeps the project's own tokens and never invents a brand colour", () => {
  const d = getDesignDirection({ productType: "Habit tracker", existingDesignTokens: { "--primary": "#0A014F", "--background": "#FAE8EB", font: { sans: "Work Sans" }, space: { 1: "4px", 2: "10px", 3: "18px" } } });
  assert.match(d.color.approach, /own colours/);
  assert.equal(d.color.roles.find((r) => r.role === "primary action")!.use, "--primary");
  assert.deepEqual(d.spacing.scale, [4, 10, 18]);
  assert.match(d.typography[0], /Keep the project's fonts\.$/);
  const none = getDesignDirection({ productType: "Habit tracker" });
  assert.doesNotMatch(JSON.stringify(none), /#[0-9a-f]{6}/i);
  assert.match(none.color.approach, /won't invent/);
});
