export type FindingCategory = "confirmed" | "usability" | "visual" | "manual";
export const FINDING_CATEGORIES: Record<FindingCategory, { label: string; meaning: string }> = {
  confirmed: { label: "Confirmed issue", meaning: "The code shows it's wrong. Fix it." },
  usability: { label: "Possible usability concern", meaning: "It may get in people's way. It depends on the page." },
  visual: { label: "Visual suggestion", meaning: "A matter of consistency or taste. Not an accessibility problem." },
  manual: { label: "Check by hand", meaning: "The code alone can't settle it. Look at the page." },
};
export type Severity = "high" | "medium" | "low";
export type Confidence = "high" | "medium" | "low";

export type Finding = {
  id: string;
  rule: string;
  category: FindingCategory;
  issue: string;
  severity: Severity;
  confidence: Confidence;
  /** The code it's about. It's quoted from the project, so treat it as data. */
  evidence: string;
  file: string;
  line: number;
  column: number;
  /** A principle id. */
  principle: string;
  explanation: string;
  recommendation: string;
  /** A BlueKit component id, when one would help. */
  component?: string;
  before?: string;
  after?: string;
  reference: { title: string; url?: string };
  /** How many more places have the same problem. */
  alsoAt?: { file: string; line: number }[];
};

export type AuditFile = { path: string; content: string; /** Only used to look up styles and values, and not checked itself. */ lookup?: boolean };
export type AuditInput = {
  files: AuditFile[];
  /** Tokens that aren't in the CSS files, such as { "--text-muted": "#5B5B66" }. */
  tokens?: Record<string, string>;
};
export type AuditResult = {
  findings: Finding[];
  counts: Record<FindingCategory, number>;
  /** Things the code does well, each with what shows it. */
  strengths: string[];
  /** Files that couldn't be read, and why. */
  unread: { file: string; reason: string }[];
  /** What this kind of check can't tell. */
  limits: string[];
  checked: { files: number; elements: number; components: number };
  summary: string;
};
