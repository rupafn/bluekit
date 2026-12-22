export type ProjectFile = {
  /** From the project's root, with forward slashes. */
  path: string;
  /** Leave it out for files that are too large or can't be shared. */
  content?: string;
};
/** Everything the analysis knows about a project. It can come from a local folder or be sent by the agent. */
export type ProjectManifest = { files: ProjectFile[]; /** True if some files were left out. */ partial?: boolean; notes?: string[] };

export type ImportEdge = { from: string; specifier: string; /** The file it points to, or null for a package or something that wasn't found. */ to: string | null; kind: "static" | "dynamic" | "type" | "reexport" | "style"; names: string[]; line: number; start: number; end: number; external: boolean };
export type Module = {
  path: string;
  lines: number;
  imports: ImportEdge[];
  exports: string[];
  components: { name: string; lines: number; hash: string }[];
  functions: { name: string; hash: string; size: number }[];
  /** size is how many fields it has. */
  types: { name: string; hash: string; size: number }[];
  hooks: number;
  /** Fetches, database calls and similar. */
  dataCalls: number;
  jsx: number;
  client: boolean;
  server: boolean;
  styling: string[];
};
export type Architecture = "feature-based" | "layer-based" | "route-colocation" | "component-based" | "package-based" | "hybrid" | "flat";
export type Framework = "next-app" | "next-pages" | "next-both" | "vite" | "react" | "unknown";

export type Level = "low" | "medium" | "high";
export type Issue = {
  id: string;
  type: IssueType;
  title: string;
  files: string[];
  severity: Level;
  confidence: Level;
  evidence: string;
  action: string;
  reason: string;
  risk: Level;
  /** What happens if nothing changes. */
  leaveIt: string;
  /** Only a suggestion, because the code can't prove it. */
  suggestion: boolean;
};
export type IssueType = "misplaced-shared-component" | "feature-component-in-shared" | "duplicate-component" | "duplicate-function" | "duplicate-type" | "file-naming" | "folder-naming" | "deep-nesting" | "single-file-folder" | "circular-dependency" | "cross-feature-import" | "large-component" | "logic-in-view" | "repeated-tokens" | "mixed-styling" | "possibly-unused" | "long-relative-imports" | "broken-import";

export type Change = {
  /** What people use to approve it, such as 1. */
  number: number;
  operation: "move" | "rename";
  from: string;
  to: string;
  reason: string;
  /** The issue it settles. */
  issue: string;
  /** Files that go with it, such as its test and its styles. */
  alongside: { from: string; to: string }[];
  affectedImports: string[];
  /** Numbers of changes that must be made too. */
  needs: number[];
  conflicts: string[];
  risk: Level;
};
export type ImportUpdate = { file: string; /** Where the file is after the change. */ newFile: string; line: number; from: string; to: string };
export type Plan = {
  id: string;
  summary: string;
  current: { architecture: Architecture; framework: Framework };
  proposed: { architecture: Architecture; note: string };
  changes: Change[];
  importUpdates: ImportUpdate[];
  /** Worth doing, but not something to do by moving files. */
  alsoConsider: { title: string; files: string[]; why: string }[];
  unchanged: string[];
  impact: { filesMoved: number; importsUpdated: number; filesTouched: number };
  risk: Level;
  risks: string[];
  validation: string[];
  rollback: string[];
  approval: string;
  /** Checks that the files are still as they were. */
  fingerprints: Record<string, string>;
};
export type PlanOptions = { strategy?: "minimal"; preserveConventions?: boolean; allowFileDeletion?: false; preservePublicExports?: boolean; only?: IssueType[]; maxChanges?: number };
