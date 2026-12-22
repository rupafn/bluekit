import type { ReactNode } from "react";
import { demos } from "./demos";
import { pots } from "./pots";
import { general, type GeneralId } from "./general";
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
import { BasicInput } from "./components/inputs/basic-input/basic-input";
import { FloatingInput } from "./components/inputs/floating-input/floating-input";
import { RevealInput } from "./components/inputs/reveal-input/reveal-input";
import { LineInput } from "./components/inputs/line-input/line-input";
import { PrefixInput } from "./components/inputs/prefix-input/prefix-input";
import { DotsCarousel } from "./components/navigation/dots-carousel/dots-carousel";
import { ArrowsCarousel } from "./components/navigation/arrows-carousel/arrows-carousel";
import { StripCarousel } from "./components/navigation/strip-carousel/strip-carousel";
import { FanCarousel } from "./components/navigation/fan-carousel/fan-carousel";
import { CurvedCarousel } from "./components/navigation/curved-carousel/curved-carousel";

export type Tone = "info" | "success" | "warning" | "error";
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

type InputLike = typeof BasicInput;
const input = (id: string, name: string, note: string, tag: string, Input: InputLike, sample: Words, extra: { type?: string; before?: string } = {}, canHide = true): Item => ({
  id, name, note, kind: "input", sample,
  render: (w) => <Input {...extra} id={w.id} label={w.label} {...(canHide && { hideLabel: w.bare })} placeholder={w.body} disabled={w.state === "off"} error={w.state === "error" && "Check this and try again."} />,
  usage: (w) => `<${tag} label=${attr(w.label)}${Object.entries(extra).map(([k, v]) => ` ${k}="${v}"`).join("")} name="…"${w.body ? ` placeholder=${attr(w.body)}` : ""} />`,
});

const generalItems = (Object.keys(general) as GeneralId[]).map((id): Item => {
  const { label = "", note, code, render, still, width, modal, tip } = demos[id];
  return {
    id, name: id === "carousel" ? "Simple" : general[id].title, kind: id, note, width, modal, tip, sample: { label },
    render: (w) => render(w.label),
    still: still && ((w) => still(w.label)),
    usage: (w) => code.replace(/=LABEL/g, () => `=${attr(w.label)}`).replace(/LABEL/g, () => child(w.label)),
  };
});

type SlideCarousel = typeof DotsCarousel;
const photos = pots.map(({ src, alt }) => <img key={src} src={src} alt={alt} draggable={false} />);
/** Dots and Arrows take any children. */
const sliding = (id: string, name: string, note: string, tag: string, Carousel: SlideCarousel): Item => ({
  id, name, note, kind: "carousel", width: 420, sample: { label: "" },
  render: () => <Carousel label="Our pots">{photos}</Carousel>,
  usage: () => `<${tag} label="Our pots">\n  {photos.map((photo) => <img key={photo.src} src={photo.src} alt={photo.alt} />)}\n</${tag}>`,
});
type PictureCarousel = typeof FanCarousel;
/** Strip, Fan and Curved take a list of pictures. */
const pictures = (id: string, name: string, note: string, tag: string, Carousel: PictureCarousel): Item => ({
  id, name, note, kind: "carousel", width: 560, sample: { label: "" },
  render: () => <Carousel label="Our pots" slides={pots} />,
  usage: () => `const pots = [\n  { src: "/vase.jpg", alt: "A round white vase", title: "Speckled vase", text: "Two stems are enough." },\n  …\n];\n\n<${tag} label="Our pots" slides={pots} />`,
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
  input("basic-input", "Basic", "A label with a plain field under it. Works anywhere.", "BasicInput", BasicInput, { label: "Email address", body: "you@example.com" }, { type: "email" }),
  input("floating-input", "Floating", "The label sits inside, and moves up when you type.", "FloatingInput", FloatingInput as InputLike, { label: "Full name", body: "" }, {}, false),
  input("reveal-input", "Reveal", "An icon slides in when you click it.", "RevealInput", RevealInput, { label: "Search", body: "Find a class" }, { type: "search" }),
  input("line-input", "Line", "A pill that opens into a line when you point at it.", "LineInput", LineInput, { label: "City", body: "Where do you live?" }),
  input("prefix-input", "Prefix", "Fixed text before or after what people type.", "PrefixInput", PrefixInput as InputLike, { label: "Website", body: "yoursite.com" }, { before: "https://" }),
  ...generalItems,
  sliding("dots-carousel", "Dots", "A dot for each slide. The long one is where you are.", "DotsCarousel", DotsCarousel),
  sliding("arrows-carousel", "Arrows", "See-through arrows sit on the picture.", "ArrowsCarousel", ArrowsCarousel),
  pictures("strip-carousel", "Strip", "Every picture shows. The one you point at opens wide.", "StripCarousel", StripCarousel),
  pictures("fan-carousel", "Fan", "Cards on a wheel. Drag it round.", "FanCarousel", FanCarousel),
  pictures("curved-carousel", "Curved", "A wall of pictures that bends around you.", "CurvedCarousel", CurvedCarousel),
];

export const itemsOf = (kind: KindId) => items.filter((item) => item.kind === kind);
export const itemById = (id: string) => items.find((item) => item.id === id)!;
