import { kinds } from "../../catalog-index.ts";
import { auditUi } from "./audit/audit.ts";
import type { AuditFile, AuditResult, Finding } from "./audit/types.ts";
import type { RuleId } from "./audit/rules.ts";
import { principleById } from "./principles.ts";
import { getDesignDirection } from "./directions.ts";
import { VISUAL_REVIEW } from "./review.ts";

/** The order to fix things in: people who are blocked first, polish last. */
export const TIERS = ["Accessibility and broken behaviour", "Finishing the task", "What stands out", "Clear interactions", "Small screens", "Visual consistency", "Polish"] as const;
type Plan = { tier: number; action: string; benefit: string; effort: "small" | "medium" | "large"; risk: string };
const P = (tier: number, action: string, benefit: string, effort: Plan["effort"], risk: string): Plan => ({ tier, action, benefit, effort, risk });
const PLANS: Record<RuleId, Plan> = {
  "button-name": P(0, "Give every icon button a name", "People using a screen reader or voice control can tell the buttons apart.", "small", "None. Nothing changes on the screen."),
  "link-name": P(0, "Give every link a name", "People know where a link goes before they follow it.", "small", "None. Nothing changes on the screen."),
  "form-label": P(0, "Add labels to the fields", "Everyone can tell what to enter, and clicking the label focuses the field.", "small", "Visible labels take some height. Check the layout."),
  "placeholder-only-label": P(0, "Turn placeholders into labels", "People can still see what a field is for after they type.", "small", "Labels take some height. Check the layout."),
  "image-alt": P(0, "Describe the images", "People who can't see them get the same information.", "small", "None. Nothing changes on the screen."),
  "positive-tabindex": P(0, "Remove positive tabIndex values", "Focus moves in the order people see.", "small", "Focus order changes. Tab through the page after."),
  "click-without-keyboard": P(0, "Turn clickable boxes into buttons or links", "Everyone can use them, including from a keyboard.", "small", "Browser button styles can show up. Reset the padding, border and font."),
  "nested-interactive": P(0, "Take controls out of other controls", "Each click does one clear thing.", "medium", "Click handling changes. Test both actions."),
  "conflicting-semantics": P(0, "Use the element that matches what it does", "Screen readers describe it correctly.", "small", "Styles that target the old element need updating."),
  "duplicate-id": P(0, "Give each element its own id", "Labels and links reach the right element.", "small", "Update anything that points to the old id."),
  "empty-heading": P(0, "Remove the empty heading", "The list of headings makes sense.", "small", "Its space may close up."),
  "text-contrast": P(0, "Raise the contrast of the text", "Everyone can read it, including outdoors.", "small", "The colour changes slightly wherever the token is used."),
  "target-size": P(0, "Make small targets easier to hit", "People with shaky hands or on phones press the right one.", "small", "Nearby items may move by a few pixels."),
  "button-type-in-form": P(1, "Stop buttons from sending the form", "People don't send a form by accident.", "small", "If something relied on it sending, add that back on purpose."),
  "missing-feedback": P(1, "Show when an action is working, done or failed", "People don't press twice, and know what to do if it fails.", "medium", "Keep the original handler. Only add states around it."),
  "competing-primary-actions": P(2, "Keep one main button in each group", "The usual choice is easy to spot.", "small", "Only the look changes."),
  "heading-order": P(2, "Put headings in order", "The structure matches what people see.", "small", "Set the size with CSS, so it looks the same."),
  "inconsistent-spacing": P(5, "Use the same spacing for the same things", "It reads as one set.", "small", "Only the look changes."),
  "token-mismatch": P(5, "Use the project's tokens", "Theme changes reach everything.", "small", "None if the value is the same."),
  "repeated-arbitrary-values": P(5, "Name the values that repeat", "One place to change them.", "small", "None if the value is the same."),
  "container-nesting": P(6, "Remove boxes that don't separate anything", "Less to look at, and more room for content.", "small", "Only the look changes. Check spacing."),
  "decorative-effects": P(6, "Keep only the effects that mean something", "The content is easier to see.", "small", "It's a matter of taste, so ask first."),
  "emoji-as-icon": P(6, "Use the project's icons", "It looks the same on every device.", "small", "Only the look changes."),
};

export type ImproveInput = {
  files?: AuditFile[]; audit?: AuditResult; tokens?: Record<string, string>;
  productType?: string; pageType?: string; audience?: string; tone?: string[]; requirements?: string[];
  /** What the agent or the person saw on the real page. */
  visualObservations?: string[];
  limit?: number;
};

/** Turns what the audit found into a short plan. If there's nothing worth doing, it says so. */
export function suggestImprovements(input: ImproveInput) {
  const { files, tokens, productType, pageType, audience, tone, requirements = [], visualObservations = [], limit = 8 } = input;
  if (!input.audit && !files?.length) throw new Error("Give the files to improve, or the result of audit_ui.");
  const audit = input.audit ?? auditUi({ files: files!, tokens });
  const groups = new Map<string, Finding[]>();
  // Checks by hand come before any change, so they're listed on their own.
  for (const f of audit.findings) if (f.category !== "manual" && f.rule in PLANS) groups.set(f.rule, [...(groups.get(f.rule) ?? []), f]);
  const rank = { high: 0, medium: 1, low: 2 };
  const all = [...groups.entries()].map(([rule, found]) => ({ rule: rule as RuleId, found, plan: PLANS[rule as RuleId] }))
    .sort((a, b) => a.plan.tier - b.plan.tier || rank[a.found[0].severity] - rank[b.found[0].severity] || b.found.length - a.found.length);
  const chosen = all.slice(0, limit);

  const recommendations = chosen.map(({ found, plan, rule }, i) => ({
    number: i + 1, priority: TIERS[plan.tier], action: plan.action,
    kind: found[0].category === "visual" ? "Optional. It's about looks." : found[0].category === "confirmed" ? "Fix" : "Worth fixing",
    where: found.slice(0, 5).map((f) => `${f.file}:${f.line}`), places: found.reduce((n, f) => n + 1 + (f.alsoAt?.length ?? 0), 0),
    findings: found.map((f) => f.id), rule, benefit: plan.benefit, principle: principleById(found[0].principle)!.name, effort: found.length > 8 && plan.effort === "small" ? "medium" : plan.effort, risk: plan.risk,
  }));
  // Only offer a component when it fixes something the audit found.
  const replacements = [...new Map(chosen.flatMap(({ found, rule }) => found.filter((f) => f.component && f.category !== "visual").map((f) => [`${f.component}|${rule}`, f] as const))).values()].map((f) => ({
    component: f.component!, name: kinds[f.component!].title, where: `${f.file}:${f.line}`, why: `${f.issue} ${kinds[f.component!].title}: ${kinds[f.component!].accessibility[0]}`, optional: "Fixing the existing element works too. Choose this only if you want the component.",
  }));
  const manual = audit.findings.filter((f) => f.category === "manual");
  const serious = audit.findings.some((f) => f.category === "confirmed" || f.category === "usability");
  const direction = productType || pageType ? getDesignDirection({ productType, pageType, audience, tone, existingDesignTokens: tokens }) : null;

  return {
    summary: !audit.checked.files ? audit.summary : !recommendations.length ? `Nothing in the code needs changing.${manual.length ? ` There ${manual.length === 1 ? "is 1 thing" : `are ${manual.length} things`} to check by hand.` : ""} Keep the design as it is.` : `${recommendations.length} ${recommendations.length === 1 ? "change" : "changes"}, starting with: ${recommendations[0].action.toLowerCase()}.${serious ? "" : " None of them is needed for the page to work, so leaving it alone is fine too."}`,
    strengths: audit.strengths,
    recommendations,
    replacements,
    checkByHand: manual.slice(0, 6).map((f) => ({ where: `${f.file}:${f.line}`, issue: f.issue, how: f.recommendation })),
    seenOnThePage: visualObservations.length ? { notes: visualObservations, note: "These came from you, not from the code. Judge them against the principles, and say which are taste." } : null,
    requirements: requirements.length ? { notes: requirements, note: "Do what was asked first. Leave out any change above that gets in its way." } : null,
    keep: ["What the page does, its data and its requests.", "Its fonts, colours and tokens.", "The names people know for things.", "Any component that already works.", ...(audit.strengths.length ? ["What's listed under strengths."] : [])],
    directionNotes: direction ? { layout: direction.layout.approach, avoid: direction.avoid.slice(0, 3), note: "Use these to judge the page, not as a reason to redesign it." } : null,
    steps: recommendations.length ? [
      "Show this plan, and ask which changes to make.",
      ...[...new Set(chosen.map((c) => c.plan.tier))].map((t) => `${TIERS[t]}: ${recommendations.filter((r) => r.priority === TIERS[t]).map((r) => `change ${r.number}`).join(", ")}.`),
      "Run audit_ui again on the changed files, and the project's own tests.",
      "Look at the page before and after, if you can open a browser.",
    ] : ["No changes. If you can open the page, use the visual review to check what the code can't show."],
    visualReview: { note: VISUAL_REVIEW.honesty, resource: "bluekit://visual-review" },
    more: Math.max(0, all.length - chosen.length),
    limits: audit.limits,
  };
}
