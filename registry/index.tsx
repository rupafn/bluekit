import type { ReactNode } from "react";
import type { KindId } from "./kinds";
import { SolidButton } from "./components/buttons/solid-button/solid-button";
import { OutlineButton } from "./components/buttons/outline-button/outline-button";
import { SoftButton } from "./components/buttons/soft-button/soft-button";
import { RollButton } from "./components/buttons/roll-button/roll-button";
import { FillButton } from "./components/buttons/fill-button/fill-button";
import { KeyButton } from "./components/buttons/key-button/key-button";
import { BareButton } from "./components/buttons/bare-button/bare-button";
import { StatusAction } from "./components/action_buttons/status-action/status-action";
import { HoldAction } from "./components/action_buttons/hold-action/hold-action";
import { ConfirmAction } from "./components/action_buttons/confirm-action/confirm-action";
import { CopyAction } from "./components/action_buttons/copy-action/copy-action";
import { NoteAlert } from "./components/alerts/note-alert/note-alert";
import { OutlineAlert } from "./components/alerts/outline-alert/outline-alert";
import { BannerAlert } from "./components/alerts/banner-alert/banner-alert";
import { ToastAlert } from "./components/alerts/toast-alert/toast-alert";

export type Tone = "info" | "success" | "warning" | "error";
export type Words = { label: string; body?: string; tone?: Tone };
export type Item = {
  id: string; name: string; kind: KindId; note: string; sample: Words;
  render: (words: Words) => ReactNode;
  usage: (words: Words) => string;
};

const pause = () => new Promise((resolve) => setTimeout(resolve, 1300));
const attr = (value: string) => (/["{}<>&]/.test(value) ? `{${JSON.stringify(value)}}` : `"${value}"`);
const child = (value: string) => (/[{}<>&]/.test(value) ? `{${JSON.stringify(value)}}` : value);

type ButtonLike = typeof SolidButton;
const button = (id: string, name: string, note: string, tag: string, Button: ButtonLike, label: string): Item => ({
  id, name, note, kind: "button", sample: { label },
  render: (w) => <Button>{w.label}</Button>,
  usage: (w) => `<${tag} onClick={…}>${child(w.label)}</${tag}>`,
});
const news: Words = { label: "Two places left", body: "Booking closes on Friday at 6pm.", tone: "info" };
type AlertLike = typeof NoteAlert;
const alert = (id: string, name: string, note: string, tag: string, Alert: AlertLike, extra = ""): Item => ({
  id, name, note, kind: "alert", sample: news,
  render: (w) => <Alert title={w.label} tone={w.tone} onDismiss={() => {}}>{w.body}</Alert>,
  usage: (w) => `<${tag} title=${attr(w.label)}${w.tone && w.tone !== "info" ? ` tone="${w.tone}"` : ""} onDismiss={…}${extra}>\n  ${child(w.body ?? "")}\n</${tag}>`,
});

export const items: Item[] = [
  button("solid-button", "Solid", "Dark and quiet. The safe main button.", "SolidButton", SolidButton, "Continue"),
  button("outline-button", "Outline", "For the second choice next to a main button.", "OutlineButton", OutlineButton, "Go back"),
  button("soft-button", "Soft", "A light tint that sits well inside a page.", "SoftButton", SoftButton, "Add a guest"),
  button("roll-button", "Roll", "The text rolls over when you point at it.", "RollButton", RollButton, "See the class"),
  button("fill-button", "Fill", "Colour fills in from the left.", "FillButton", FillButton, "Join the list"),
  button("key-button", "Key", "Pushes down like a key when clicked.", "KeyButton", KeyButton, "Next question"),
  button("bare-button", "Bare", "Just text, with an underline that draws in.", "BareButton", BareButton, "Skip for now"),
  {
    id: "status-action", name: "Status", kind: "action-button", note: "Shows working, done or failed.", sample: { label: "Save changes" },
    render: (w) => <StatusAction onAction={pause}>{w.label}</StatusAction>,
    usage: (w) => `<StatusAction onAction={async () => { await save(); }}>\n  ${child(w.label)}\n</StatusAction>`,
  },
  {
    id: "hold-action", name: "Hold", kind: "action-button", note: "Press and hold, for things you can't undo.", sample: { label: "Hold to delete" },
    render: (w) => <HoldAction onAction={() => {}} doneText="Deleted">{w.label}</HoldAction>,
    usage: (w) => `<HoldAction onAction={() => remove(id)} doneText="Deleted">\n  ${child(w.label)}\n</HoldAction>`,
  },
  {
    id: "confirm-action", name: "Confirm", kind: "action-button", note: "Asks once more before it acts.", sample: { label: "Cancel booking" },
    render: (w) => <ConfirmAction onAction={() => {}}>{w.label}</ConfirmAction>,
    usage: (w) => `<ConfirmAction onAction={() => cancel(id)}>\n  ${child(w.label)}\n</ConfirmAction>`,
  },
  {
    id: "copy-action", name: "Copy", kind: "action-button", note: "Copies text and says so.", sample: { label: "Copy link" },
    render: (w) => <CopyAction text="https://example.com">{w.label}</CopyAction>,
    usage: (w) => `<CopyAction text={url}>${child(w.label)}</CopyAction>`,
  },
  alert("note-alert", "Note", "A tinted note that sits in the page.", "NoteAlert", NoteAlert),
  alert("outline-alert", "Outline", "White with a thin line in the tone's colour.", "OutlineAlert", OutlineAlert),
  alert("banner-alert", "Banner", "A full-width strip for the top of a page.", "BannerAlert", BannerAlert),
  alert("toast-alert", "Toast", "Floats over the page and can close itself.", "ToastAlert", ToastAlert as AlertLike, " duration={6000}"),
];

export const itemsOf = (kind: KindId) => items.filter((item) => item.kind === kind);
export const itemById = (id: string) => items.find((item) => item.id === id)!;
