/** What kind of support an idea has. Only "research" means it was measured in experiments. */
export type Evidence = "research" | "theory" | "heuristic" | "standard" | "convention" | "preference";
export const EVIDENCE: Record<Evidence, { label: string; meaning: string }> = {
  research: { label: "Research finding", meaning: "Measured in experiments. The setting may differ from yours." },
  theory: { label: "Psychological theory", meaning: "Explains many findings, but doesn't predict what one screen will do." },
  heuristic: { label: "Usability heuristic", meaning: "A rule of thumb from expert practice. Not a law, and not proof." },
  standard: { label: "Accessibility standard", meaning: "A published W3C standard or guide. Some parts are testable." },
  convention: { label: "Industry convention", meaning: "Common practice that people have come to expect." },
  preference: { label: "Taste", meaning: "A judgement about looks. Reasonable people disagree." },
};

export type Reference = {
  id: string;
  title: string;
  authors: string;
  year: string;
  source: string;
  url?: string;
  doi?: string;
  /** verified: the details matched a publisher, index or W3C record. partly-verified: the work exists, but part of what we give hasn't been confirmed. needs-verification: not checked. */
  status: "verified" | "partly-verified" | "needs-verification";
  /** What was checked, or what wasn't. */
  note: string;
};

export type PrincipleCategory = "cognitive" | "perception" | "usability" | "behaviour" | "accessibility";
export const PRINCIPLE_CATEGORIES: Record<PrincipleCategory, string> = {
  cognitive: "Thinking and deciding", perception: "Seeing", usability: "Using", behaviour: "Motivation and choice", accessibility: "Accessibility",
};

export type Principle = {
  id: string;
  name: string;
  category: PrincipleCategory;
  evidence: Evidence;
  summary: string;
  explanation: string;
  /** What to do with it on a screen. */
  application: string;
  contexts: string[];
  limitations: string[];
  exceptions: string[];
  recommended: string[];
  discouraged: string[];
  /** Component ids. */
  components: string[];
  good: { note: string; code: string };
  poor: { note: string; code: string };
  /** Audit rule ids. */
  auditRules: string[];
  references: string[];
  /** Words that make it relevant. */
  tags: string[];
};
