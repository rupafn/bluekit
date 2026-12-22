export type Tone = "info" | "success" | "warning" | "error";
export type KindId = "button" | "action-button" | "alert" | "input";
/** CSS property to value, such as { "border-radius": "12px" }. */
export type Styles = Record<string, string>;

export type Language = "ts" | "js";

export type LibraryComponent = {
  id: string;
  name: string;
  kind: KindId;
  note: string;
  className: string;
  css: string;
  tsx: string;
  /** The same component in plain JavaScript. */
  jsx: string;
  usage: string;
  /** Plain markup with {{label}}, {{body}} and {{id}} to fill in. */
  html: string;
};
export type Library = {
  kinds: Record<KindId, { title: string; advice: string }>;
  components: LibraryComponent[];
  /** The design rules in skills/bluekit. SKILL.md comes first. */
  skills: { path: string; content: string }[];
};

/** What we know about the element the person picked. */
export type Target = {
  page: string;
  tag: string;
  text: string;
  classes: string;
  html: string;
  near: string;
  margin: string;
  reactComponents: string[];
};
/** One change, as the panel sends it. */
export type Change = {
  target: Target;
  component: string | null;
  tone: Tone | null;
  styles: Styles;
  text: string | null;
};
export type Status = "waiting" | "working" | "done" | "failed";
export type SavedChange = Change & { id: number; status: Status; summary: string };

/** What the panel hears back from the bridge. */
export type SentChange = Pick<SavedChange, "id" | "status" | "summary" | "component"> & { text: string; tag: string };
export type BridgeStatus = { bluekit: true; agent: boolean; listening: boolean; changes: SentChange[] };

/** Built into the panel script by scripts/build.ts. */
export type PanelData = {
  components: Pick<LibraryComponent, "id" | "name" | "kind" | "note" | "className" | "css" | "html">[];
  kinds: Record<KindId, { label: string }>;
};
