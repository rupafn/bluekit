export type Tone = "info" | "success" | "warning" | "error";
/** The kinds the panel can swap in a running app. */
export type KindId = "button" | "action-button" | "alert" | "input";
/** CSS property to value, such as { "border-radius": "12px" }. */
export type Styles = Record<string, string>;

export type Language = "ts" | "js";

export type LibraryComponent = {
  id: string;
  name: string;
  /** A KindId, or the id of a general component such as select. */
  kind: string;
  note: string;
  className: string;
  css: string;
  tsx: string;
  /** The same component in plain JavaScript. */
  jsx: string;
  usage: string;
  /** Plain markup with {{label}}, {{body}} and {{id}} to fill in. Empty if the panel can't swap it in. */
  html: string;
};
/** One component, with its design data. Its styles are in Library.components, with the same kind. */
export type LibraryKind = {
  title: string;
  group: string;
  about: string;
  advice: string;
  useCases: string[];
  avoid: string[];
  accessibility: string[];
  responsive: string[];
  keyboard: [keys: string, what: string][];
  /** The ids of its styles. */
  variants: string[];
  /** Runs in the browser, so it needs "use client" in Next.js. */
  client: boolean;
  principles: string[];
  states: string[];
  tags: string[];
  alternatives: string[];
  pairs: string[];
  compose: string;
  mistakes: string[];
};
export type Library = {
  kinds: Record<string, LibraryKind>;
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
  components: (Pick<LibraryComponent, "id" | "name" | "note" | "className" | "css" | "html"> & { kind: KindId })[];
  kinds: Record<KindId, { label: string }>;
};

/* ---------- Motion ---------- */

export type MotionProp = { name: string; type: string; about: string; required: boolean; default?: unknown };
/** One animation, with everything the site and the agent need to know. */
export type MotionItem = {
  id: string;
  /** The component's name in code, such as WaveText. */
  name: string;
  title: string;
  /** Which collection it belongs to. */
  type: "motion" | "bloom" | "block";
  category: string;
  also?: string;
  about: string;
  rendering: string;
  performance: "low" | "medium" | "high";
  triggers: string[];
  props: MotionProp[];
  controls: ({ prop: string; label: string; kind: string } & Record<string, unknown>)[];
  demo: Record<string, unknown>;
  inside?: string;
  /** An example, ready to paste. */
  usage: string;
  /** Where the source is in the BlueKit repository. */
  source: string;
  tsx: string;
  jsx: string;
  css: string;
  /** Shared files it needs, by name. */
  shared: string[];
  dependencies: string[];
  reduced: string;
  mobile: string;
  uses: string[];
  avoid: string[];
  tips: string[];
  access: string[];
  speed: string;
  related: string[];
  tags: string[];
  featured: boolean;
  added: string;
  tier: "free" | "pro";
  /** Bloom only: the aesthetics it suits, its keys, its states and a request to try. */
  aesthetics?: string[];
  keyboard?: [keys: string, what: string][];
  states?: string[];
  ask?: string;
  /** Blocks only: the BlueKit components it's built from, by id. */
  components?: string[];
  /** Blocks only: props that are functions, as code, because an example can't guess them. */
  wire?: string[];
  /** Blocks only: what your own code has to do. */
  needs?: string[];
  /** Blocks only: situations to look at in the preview. */
  situations?: { name: string; values?: Record<string, unknown>; /** What the pretend server answers. */ answer?: string }[];
  /** Blocks only: how much room a preview needs. */
  preview?: { wide: boolean; height: number; /** Less room in the gallery, where nothing opens. */ gallery?: number };
  /** Blocks only: the design principles behind it, each with how it's used here. */
  principles?: { id: string; how: string }[];
  /** Blocks only: what people see first, and why. */
  hierarchy?: string;
  /** Blocks only: what it does to keep things easy to take in. */
  load?: string;
  mistakes?: string[];
  /** Blocks only: components or blocks to use in place of it. */
  alternatives?: { id: string; when: string }[];
  version?: string;
  /** Blocks only: a collection with a look of its own. */
  collection?: "bloom";
  /** Bloom blocks only: what's drawn, and by whom. */
  art?: string;
};
/** The same without its source. */
export type MotionFact = Omit<MotionItem, "tsx" | "jsx" | "css">;
export type MotionLibrary = { categories: Record<string, { title: string; about: string }>; shared: Record<string, { tsx: string; jsx: string; css?: string }>; items: MotionItem[] };
