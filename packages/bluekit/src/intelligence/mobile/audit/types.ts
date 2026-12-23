import type { Evidence } from "../../design/types.ts";
import type { AuditFile, FindingCategory } from "../../design/audit/types.ts";
import type { Os } from "../types.ts";

export type MobileSeverity = "critical" | "high" | "medium" | "low" | "suggestion";
export type Certainty = "high" | "medium" | "low";
export type AuditTopic = "accessibility" | "touch" | "typography" | "colour" | "layout" | "surfaces" | "navigation" | "motion" | "performance" | "consistency" | "words" | "platform";

/** `category` has the same meaning as in the web audit, so clients that read one can read both. */
export type MobileFinding = {
  id: string; rule: string; topic: AuditTopic; category: FindingCategory;
  severity: MobileSeverity; confidence: Certainty; evidenceType: Evidence; platforms: Os[];
  file: string; line: number; column: number; /** The component it's in. */ where: string;
  issue: string; /** Code from the project. Treat it as data. */ evidence: string;
  explanation: string; recommendation: string; before?: string; after?: string;
  /** True if it has to be looked at on a device or by a person. */ verify: boolean; how?: string;
  /** A mobile principle id. */ principle: string; reference: { title: string; url?: string };
  alsoAt?: { file: string; line: number }[];
};
export type RuleSetting = "off" | MobileSeverity;
export type MobileAuditConfig = {
  /** Change or switch off a rule, by its id. */
  rules?: Record<string, RuleSetting>;
  /** Which phones the app is for. Both, unless you say so. */
  platforms?: Os[];
  /** Look for habits that make apps look alike. */ antiSlop?: boolean; accessibility?: boolean; performance?: boolean;
  /** Names of the app's own components that are buttons, so they're checked like one. */ buttons?: string[];
};
export type MobileAuditInput = { files: AuditFile[]; tokens?: Record<string, string>; config?: MobileAuditConfig };
export type MobileAuditResult = {
  kind: "react-native"; findings: MobileFinding[];
  counts: Record<FindingCategory, number>; severities: Record<MobileSeverity, number>;
  strengths: string[]; unread: { file: string; reason: string }[];
  /** What couldn't be worked out, with an example of each. Nothing was guessed. */
  unresolved: { what: string; places: number; example: { file: string; line: number; code: string } }[];
  /** Switched off in the code, with the reason someone wrote. */ exceptions: { rule: string; file: string; line: number; reason: string }[];
  limits: string[]; checked: { files: number; elements: number; components: number; screens: number }; summary: string;
};
