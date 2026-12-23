import { auditMobile } from "./audit/audit.ts";
import { MOBILE_RULES, TIERS, type MobileRuleId, type Rule } from "./audit/info.ts";
import type { MobileAuditConfig, MobileAuditResult, MobileFinding } from "./audit/types.ts";
import type { AuditFile } from "../design/audit/types.ts";
import { mobilePrincipleById } from "./principles.ts";
import { getMobileDirection } from "./recommend.ts";
import { MOBILE_REVIEW } from "./review.ts";

export type MobileImproveInput = { files?: AuditFile[]; audit?: MobileAuditResult; tokens?: Record<string, string>; config?: MobileAuditConfig; productType?: string; pageType?: string; audience?: string; tone?: string[]; requirements?: string[]; visualObservations?: string[]; limit?: number };
const RANK = { critical: 0, high: 1, medium: 2, low: 3, suggestion: 4 };

/** A short, ordered plan from what the audit found. It has the same parts as the one for web pages. */
export function suggestMobileImprovements(input: MobileImproveInput) {
  const { productType, pageType, audience, tone, requirements = [], visualObservations = [], limit = 8 } = input;
  if (!input.audit && !input.files?.length) throw new Error("Give the files to improve, or the result of audit_ui.");
  const audit = input.audit ?? auditMobile({ files: input.files!, tokens: input.tokens, config: input.config }), groups = new Map<string, MobileFinding[]>();
  for (const f of audit.findings) if (f.category !== "manual") groups.set(f.rule, [...(groups.get(f.rule) ?? []), f]);
  const all = [...groups].map(([rule, found]) => ({ rule, found, plan: (MOBILE_RULES[rule as MobileRuleId] as Rule).plan, worst: Math.min(...found.map((f) => RANK[f.severity])) })).sort((a, b) => Number(a.worst > 2) - Number(b.worst > 2) || a.plan.tier - b.plan.tier || a.worst - b.worst || b.found.length - a.found.length), chosen = all.slice(0, limit);
  const recommendations = chosen.map(({ rule, found, plan }, i) => ({
    number: i + 1, priority: TIERS[plan.tier], action: plan.action, kind: found.every((f) => f.category === "visual") ? "Optional. It's about looks." : found.some((f) => f.category === "confirmed") ? "Fix" : "Worth fixing", severity: found[0].severity,
    where: found.slice(0, 5).map((f) => `${f.file}:${f.line}`), places: found.reduce((n, f) => n + 1 + (f.alsoAt?.length ?? 0), 0), findings: found.map((f) => f.id), rule, benefit: plan.benefit, principle: mobilePrincipleById(found[0].principle)!.title, effort: found.length > 8 && plan.effort === "small" ? "medium" : plan.effort, risk: plan.risk,
  }));
  const manual = audit.findings.filter((f) => f.category === "manual"), serious = audit.findings.some((f) => RANK[f.severity] < 3), direction = productType || pageType ? getMobileDirection({ appType: productType, screenType: pageType, audience, personality: tone, preserveBrand: true }) : null;
  return {
    summary: !audit.checked.files ? audit.summary : !recommendations.length ? `Nothing in the code needs changing.${manual.length ? ` There ${manual.length === 1 ? "is 1 thing" : `are ${manual.length} things`} to check on a device.` : ""} Keep the design as it is.` : `${recommendations.length} ${recommendations.length === 1 ? "change" : "changes"}, starting with: ${recommendations[0].action[0].toLowerCase()}${recommendations[0].action.slice(1)}.${serious ? "" : " None of them is needed for the app to work, so leaving it alone is fine too."}`,
    strengths: audit.strengths, recommendations, replacements: [],
    checkByHand: manual.slice(0, 6).map((f) => ({ where: `${f.file}:${f.line}`, issue: f.issue, how: f.how ?? f.recommendation })),
    seenOnThePage: visualObservations.length ? { notes: visualObservations, note: "These came from you, not from the code. Judge them against the principles, and say which are taste." } : null,
    requirements: requirements.length ? { notes: requirements, note: "Do what was asked first. Leave out any change above that gets in its way." } : null,
    keep: ["What the app does, its data and its requests.", "Its fonts, colours and tokens.", "Its navigation library.", "The names people know for things.", ...(audit.strengths.length ? ["What's listed under strengths."] : [])],
    directionNotes: direction ? { first: direction.first, avoid: direction.canGo.slice(0, 3), note: "Use these to judge the screen, not as a reason to redesign it." } : null,
    steps: recommendations.length ? ["Show this plan, and ask which changes to make.", ...[...new Set(chosen.map((c) => c.plan.tier))].map((t) => `${TIERS[t]}: ${recommendations.filter((r) => r.priority === TIERS[t]).map((r) => `change ${r.number}`).join(", ")}.`), "Run audit_ui again on the changed files, and the project's own tests.", "Look at the screens before and after on a simulator or a phone."] : ["No changes. Use the mobile review to check on a device what the code can't show."],
    visualReview: { note: MOBILE_REVIEW.honesty, resource: "bluekit://mobile-review" }, more: Math.max(0, all.length - chosen.length), limits: audit.limits,
  };
}
