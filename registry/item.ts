import type { ReactNode } from "react";
import type { GeneralId, GroupId } from "./general";
import type { KindId } from "./kinds";
import names from "./names.json";

/** The title, group and short name of each component. Made from kinds.ts by scripts/build.ts, so pages don't have to load every word in it. */
export const nameOf = names as Record<KindId, { title: string; one: string; group: GroupId }>;

export type Tone = "info" | "success" | "warning" | "error";
/** The style each swappable kind starts with on its page. The others start with their first. */
export const STARTS: Partial<Record<KindId, string>> = { button: "outline-button", "action-button": "status-action", alert: "note-alert", input: "basic-input" };

/** body is the second line of an alert, or the placeholder of an input. */
export type Words = { label: string; body?: string; tone?: Tone; state?: "error" | "off"; /** Leaves out an input's label. */ bare?: boolean; id?: string };
export type Item = {
  id: string; name: string; kind: KindId; note: string; sample: Words;
  render: (words: Words) => ReactNode;
  usage: (words: Words) => string;
  /** How wide to show it on the website. */
  width?: number;
  still?: (words: Words) => ReactNode;
  modal?: boolean;
  /** Shown above the settings, when they need explaining. */
  tip?: string;
};

export const attr = (value: string) => (/["{}<>&]/.test(value) ? `{${JSON.stringify(value)}}` : `"${value}"`);
export const child = (value: string) => (/[{}<>&]/.test(value) ? `{${JSON.stringify(value)}}` : value);

/** A live example of a general component, and the code to copy. In code, LABEL is filled with the words from the page. */
export type Demo = {
  /** The words people can edit on the page. Leave out if there's no single one. */
  label?: string;
  note: string;
  /** How wide to show it. Leave out for its own width. */
  width?: number;
  render: (label: string) => ReactNode;
  /** A copy that's always open, for things that open over the page. */
  still?: (label: string) => ReactNode;
  /** True if it blocks the page while open, so the open copy is shown next to its button. */
  modal?: true;
  /** Shown above the settings, when they need explaining. */
  tip?: string;
  code: string;
};
/** What the first style is called, when a component has several. */
const FIRST: Partial<Record<GeneralId, string>> = { carousel: "Simple", grid: "Bento" };
/** Turns examples into items the pages can show. */
export const fromDemos = (demos: Partial<Record<GeneralId, Demo>>) => (Object.keys(demos) as GeneralId[]).map((id): Item => {
  const { label = "", note, code, render, still, width, modal, tip } = demos[id]!;
  return {
    id, name: FIRST[id] ?? nameOf[id].title, kind: id, note, width, modal, tip, sample: { label },
    render: (w) => render(w.label),
    still: still && ((w) => still(w.label)),
    usage: (w) => code.replace(/=LABEL/g, () => `=${attr(w.label)}`).replace(/LABEL/g, () => child(w.label)),
  };
});
