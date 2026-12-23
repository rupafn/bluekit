/* The panel. Runs inside the person's app, in its own shadow root, so its
   styles and the app's styles can't touch. scripts/build.ts compiles it into
   one script and fills in DATA. */
import { LOGO } from "./logo.ts";
import { checkLine, JUSTIFY, PROPERTIES } from "./styles.ts";
import type { BridgeStatus, Change, KindId, PanelData, SentChange, Styles, Target, Tone } from "./types.ts";

declare const DATA: PanelData;
declare global {
  interface Window { __bluekit?: boolean }
}

type Item = PanelData["components"][number];
type Words = { label: string; body?: string; close?: boolean; /** The label can't be seen on the page. */ hidden?: boolean };
/** A change shown on the page but not sent yet. */
type Draft = {
  el: HTMLElement;
  /** The stand-in shown in place of el. */
  clone: HTMLElement | null;
  kind: KindId | null;
  /** The kind of component listed in the panel, if the person chose another. */
  shown?: KindId;
  info: Target;
  title: string;
  component: string | null;
  styles: Styles;
  text: string | null;
  tone: Tone;
  /** The style attribute and text it had before we changed it. */
  before: string | null;
  original: string;
  /** The input's own label, hidden while our stand-in shows one. */
  hid: { el: HTMLElement; before: string | null }[];
  id?: number;
};
type FieldEvent = Event & { target: HTMLInputElement };
type Props = {
  onclick?: (event: MouseEvent) => void;
  oninput?: (event: FieldEvent) => void;
  onchange?: (event: FieldEvent) => void;
  onsubmit?: (event: SubmitEvent) => void;
  onkeydown?: (event: KeyboardEvent) => void;
} & { [attribute: string]: unknown };
type Child = Node | string | null | undefined | false;

function run() {
  const script = document.currentScript as HTMLScriptElement | null;
  const base = script?.src ? new URL(script.src).origin : "http://localhost:4747";
  const WIDTH = 344;
  const wide = () => window.innerWidth > 760;

  function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: (Child | Child[])[]): HTMLElementTagNameMap[K] {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key.startsWith("on")) node.addEventListener(key.slice(2), value as EventListener);
      else if (key in node && typeof value !== "string") Object.assign(node, { [key]: value });
      else if (value !== undefined && value !== false && value !== null) node.setAttribute(key, value === true ? "" : String(value));
    }
    node.append(...children.flat().filter((c): c is Node | string => c !== null && c !== undefined && c !== false));
    return node;
  }
  const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
  const escape = (text: string) => text.replace(/[&<>"]/g, (c) => ENTITIES[c]);

  /* ---------- Working out what was clicked ---------- */

  const CONTROL = "button, a, input, textarea, select, [role=button], [role=switch]";
  const ALERT = "[role=alert], [role=status], [class*=alert i], [class*=toast i], [class*=banner i], [class*=notice i], [class*=callout i]";
  const FIELD = "input:not([type=checkbox], [type=radio], [type=range], [type=file], [type=color], [type=submit], [type=button], [type=reset], [type=image], [type=hidden])";
  function kindOf(el: Element): KindId | null {
    if (el.matches(FIELD)) return "input";
    if (el.matches("button, a, [role=button], input[type=submit], input[type=button]")) return "button";
    if (el.matches(ALERT)) return "alert";
    return null;
  }
  /** Clicks inside a button or an alert choose the whole thing. */
  const target = (el: HTMLElement): HTMLElement => el.closest<HTMLElement>(CONTROL) ?? el.closest<HTMLElement>(ALERT) ?? el;
  const tidy = (text: string | null | undefined) => (text ?? "").trim().replace(/\s+/g, " ").slice(0, 60);
  /** Never reads what someone typed into a field, only what the field is called. */
  const labelOf = (el: Element): string => {
    if (el.matches(FIELD) || el instanceof HTMLTextAreaElement) return inputWords(el as HTMLInputElement).label;
    return tidy(el.getAttribute("aria-label") || (el instanceof HTMLInputElement ? el.value : "") || el.textContent);
  };
  function inputWords(el: HTMLInputElement): Words {
    const seen = tidy(el.labels?.[0]?.innerText);
    const shown = Boolean(seen) && el.labels![0].getBoundingClientRect().width > 2;
    return { label: seen || tidy(el.getAttribute("aria-label")) || tidy(el.placeholder) || tidy(el.name), body: el.placeholder, hidden: !shown };
  }
  const NAMES: Record<string, string> = { button: "Button", alert: "Alert", input: "Input", H1: "Heading", H2: "Heading", H3: "Heading", P: "Text", IMG: "Image" };
  const nameOf = (el: Element) => {
    const kind = el.matches("textarea, select") ? "Field"
      : NAMES[kindOf(el) ?? el.tagName] ?? "Box";
    const label = kind === "Box" ? labelOf(el.querySelector("h1, h2, h3, h4") ?? el) : labelOf(el);
    return label ? `${kind}, “${label.length > 26 ? label.slice(0, 25) + "…" : label}”` : kind;
  };
  /** Splits an alert into its first line and the rest. */
  function alertWords(el: Element): Words {
    const first = el.querySelector("h1, h2, h3, h4, strong, b, [class*=title i]") ?? [...el.querySelectorAll("p, div, span")].find((n) => n.textContent?.trim() && !n.childElementCount);
    const all = labelOf(el), copy = el.cloneNode(true) as Element;
    copy.querySelectorAll("button, svg").forEach((n) => n.remove());
    const whole = (copy.textContent ?? "").trim().replace(/\s+/g, " ");
    const label = first?.textContent?.trim() || whole || all;
    return { label, body: whole.startsWith(label) ? whole.slice(label.length).trim() : "", close: Boolean(el.querySelector("button")) };
  }
  const guessTone = (el: HTMLElement): Tone => {
    const text = `${el.getAttribute("class") ?? ""} ${el.dataset.tone ?? ""} ${el.dataset.variant ?? ""}`.toLowerCase();
    return /error|danger|destructive/.test(text) ? "error" : /warn/.test(text) ? "warning" : /success/.test(text) ? "success" : "info";
  };
  const onlyText = (el: Element) => el.childElementCount === 0 && (el.textContent ?? "").trim() !== "" && !el.matches("input, textarea");

  /** The parts of React's own records that we read. They only exist in development. */
  type Fiber = { type?: { displayName?: string; name?: string }; name?: string; _debugOwner?: Fiber; owner?: Fiber };
  function reactNames(el: HTMLElement) {
    const key = Object.keys(el).find((k) => k.startsWith("__reactFiber$"));
    const names: string[] = [];
    let fiber = key ? (el as unknown as Record<string, Fiber>)[key]._debugOwner : undefined;
    for (; fiber && names.length < 6; fiber = fiber._debugOwner ?? fiber.owner) {
      const name = fiber.type?.displayName || fiber.type?.name || fiber.name;
      if (name && !names.includes(name)) names.push(name);
    }
    return names;
  }
  function describe(el: HTMLElement): Target {
    const copy = el.cloneNode(true) as HTMLElement;
    copy.removeAttribute("style");
    if (kindOf(el) === "input") copy.removeAttribute("value");
    let near: Element | null = null;
    for (let node: Element | null = el; node && !near; node = node.parentElement) near = node.querySelector("h1, h2, h3");
    return {
      page: location.pathname, tag: el.tagName.toLowerCase(), text: labelOf(el), classes: el.getAttribute("class") ?? "", html: copy.outerHTML.slice(0, 600),
      near: near?.textContent?.trim() ?? "", margin: getComputedStyle(el).margin, reactComponents: reactNames(el),
    };
  }

  /* ---------- Drafts: changes shown on the page but not sent yet ---------- */

  const drafts: Draft[] = [];
  let picked: Draft | null = null;
  let sent: SentChange[] = [];
  function current() {
    if (!picked) throw new Error("Nothing is picked.");
    return picked;
  }

  function pick(el: HTMLElement) {
    const mine = drafts.find((d) => d.el === el || d.clone === el || d.clone?.contains(el));
    picked = mine ?? { el, kind: kindOf(el), info: describe(el), title: nameOf(el), clone: null, component: null, styles: {}, text: null, tone: guessTone(el), before: el.getAttribute("style"), original: el.textContent ?? "", hid: [] };
    pane = picked.kind ? pane : "adjust";
    render();
  }
  const live = (d = current()) => d.clone ?? d.el;
  /** The part that styles apply to. For an input that's the box, not its label. */
  const styled = (d = current()) => {
    const className = DATA.components.find((c) => c.id === d.component)?.className;
    return (className && d.clone?.querySelector<HTMLElement>(`.${className}`)) || live(d);
  };
  const changed = (d: Draft) => Boolean(d.component || d.text !== null || Object.keys(d.styles).length);
  function keep(d: Draft) {
    const at = drafts.indexOf(d);
    if (changed(d) && at < 0) drafts.push(d);
    if (!changed(d) && at >= 0) drafts.splice(at, 1);
  }

  let madeIds = 0;
  function build(component: Item, words: Words, tone: Tone) {
    const holder = document.createElement("template");
    holder.innerHTML = component.html.replaceAll("{{label}}", escape(words.label)).replaceAll("{{body}}", escape(words.body ?? "")).replaceAll("{{id}}", `bluekit-${++madeIds}`);
    const node = holder.content.firstElementChild as HTMLElement;
    if (component.kind === "alert") {
      setTone(node, tone);
      if (words.close === false) node.querySelector(".bk-alert-close")?.remove();
      if (!words.body) node.querySelector("[data-body]")?.remove();
    }
    if (component.kind === "input" && words.hidden) node.setAttribute("data-hide-label", "");
    return node;
  }
  const ICONS = { info: "M10 9v5M10 6.2v.1", success: "M6.5 10.3l2.4 2.4 4.6-5", warning: "M10 6v5M10 13.8v.1", error: "M7.4 7.4l5.2 5.2M12.6 7.4l-5.2 5.2" };
  function setTone(node: HTMLElement, tone: Tone) {
    node.dataset.tone = tone;
    node.querySelector("svg path")?.setAttribute("d", ICONS[tone]);
  }
  const words = (kind: KindId, d = current()): Words => {
    const found: Words = kind === "alert" ? alertWords(d.el) : kind === "input" && d.kind === "input" ? inputWords(d.el as HTMLInputElement) : { label: labelOf(d.el) };
    return { ...found, label: d.text ?? (found.label || "Label") };
  };
  function replace(component: Item | null) {
    const draft = current();
    draft.clone?.remove();
    draft.clone = null;
    draft.component = component?.id ?? null;
    draft.styles = {};
    restoreStyle(draft);
    if (component) {
      const node = build(component, words(component.kind), draft.tone);
      const old = getComputedStyle(draft.el);
      node.style.margin = old.margin;
      if (component.kind === "input") node.style.flex = old.flex;
      draft.clone = node;
      const label = component.kind === "input" && draft.el instanceof HTMLInputElement ? draft.el.labels?.[0] : undefined;
      const around = label?.contains(draft.el) ? label : draft.el;
      around.after(node);
      for (const el of new Set([label, draft.el])) {
        if (!el) continue;
        if (el !== draft.el) draft.hid.push({ el, before: el.getAttribute("style") });
        el.style.setProperty("display", "none", "important");
      }
    }
    keep(draft);
    render();
  }
  function restoreStyle(d: Draft) {
    for (const { el, before } of [{ el: d.el, before: d.before }, ...d.hid.splice(0)]) {
      if (before === null) el.removeAttribute("style"); else el.setAttribute("style", before);
    }
  }
  /** Flex boxes ignore text-align, so move their content too. Snug buttons have no room to show it. */
  function align(value: string) {
    const node = styled();
    const isFlex = /flex/.test(getComputedStyle(node).display) && (kindOf(node) === "button" || onlyText(node));
    if (isFlex) node.style.setProperty("justify-content", JUSTIFY[value], "important");
  }
  function isSnug() {
    const node = styled(), style = getComputedStyle(node), range = document.createRange();
    range.selectNodeContents(node);
    const room = node.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    return room - range.getBoundingClientRect().width < 3;
  }
  function setStyle(property: string, value: string | null) {
    const draft = current();
    if (value === null) {
      delete draft.styles[property];
      if (draft.clone) { styled().style.removeProperty(property); if (property === "text-align") styled().style.removeProperty("justify-content"); }
      else { restoreStyle(draft); for (const [p, v] of Object.entries(draft.styles)) draft.el.style.setProperty(p, v, "important"); if (draft.styles["text-align"]) align(draft.styles["text-align"]); }
    } else {
      draft.styles[property] = value;
      styled().style.setProperty(property, value, "important");
      if (property === "text-align") align(value);
    }
    keep(draft);
  }
  function setText(value: string) {
    const draft = current();
    const same = value === draft.original;
    draft.text = same ? null : value;
    const node = live();
    const span = node.querySelector<HTMLElement>("[data-label]");
    if (span) { span.textContent = value; if (span.dataset.text) span.dataset.text = value; } else node.textContent = value;
    keep(draft);
  }
  function discard(d: Draft) {
    d.clone?.remove();
    restoreStyle(d);
    if (d.text !== null) d.el.textContent = d.original;
    const at = drafts.indexOf(d);
    if (at >= 0) drafts.splice(at, 1);
  }
  const toChange = (d: Draft): Change => ({ target: d.info, component: d.component, styles: d.styles, text: d.text, tone: d.component ? d.tone : null });

  /* ---------- The panel ---------- */

  const host = h("div", { id: "bluekit" });
  const root = host.attachShadow({ mode: "open" });
  const hoverable = (css: string) => css + (css.match(/^\.bk-[^{]*:hover[^{]*\{[^}]*\}/gm) ?? []).map((r) => r.replace(/^\.(bk-[\w-]+):hover/, ".tile:hover .$1")).join("\n");
  const libraryCss = DATA.components.map((c) => c.css).join("\n");
  const panel = h("aside", { class: "panel", "aria-label": "BlueKit" });
  const boxName = h("span");
  const box = h("div", { class: "box", hidden: true }, boxName);
  const launcher = h("button", { class: "launcher", type: "button", onclick: () => toggle(true) }, h("img", { src: LOGO, alt: "", width: "22" }), "BlueKit");
  root.append(h("style", {}, `
  :host { all: initial; }
  * { box-sizing: border-box; }
  .panel, .launcher, .box { font: 14px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif; color: #18181B; -webkit-font-smoothing: antialiased; }
  .panel :where(button, input, select) { font: inherit; color: inherit; }
  .panel :where(button, input, select):focus-visible, .launcher:focus-visible { outline: 2px solid #1769E0; outline-offset: 1px; }
  .panel { position: fixed; z-index: 2147483646; inset: 0 0 0 auto; width: ${WIDTH}px; background: #FFF; border-left: 1px solid #E4E4E7; display: flex; flex-direction: column; }
  .panel[hidden], .launcher[hidden], .box[hidden] { display: none; }
  .top { display: flex; align-items: center; gap: 8px; padding: 12px 12px 12px 16px; }
  .top strong { font-size: 16px; font-weight: 650; letter-spacing: -0.02em; margin-right: auto; display: flex; align-items: center; gap: 8px; }
  .quiet { border: 0; background: none; padding: 6px 8px; border-radius: 7px; cursor: pointer; color: #52525B; }
  .quiet:hover { background: #F4F4F5; color: #18181B; }
  .pick { border: 1px solid #D4D4D8; background: #FFF; border-radius: 8px; padding: 6px 12px; cursor: pointer; font-weight: 550; }
  .pick[aria-pressed=true] { background: #1769E0; border-color: #1769E0; color: #FFF; }
  .scroll { flex: 1; overflow-y: auto; padding: 0 16px 20px; }
  .empty { padding: 26px 0; color: #52525B; }
  .empty b { display: block; color: #18181B; font-size: 17px; font-weight: 620; letter-spacing: -0.01em; margin-bottom: 6px; }
  .chosen { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 0; border-top: 1px solid #EEEEF0; }
  .chosen span { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .chosen .quiet { flex: none; margin-right: -8px; }
  .tabs { display: grid; grid-template-columns: 1fr 1fr; background: #F1F1F3; border-radius: 9px; padding: 3px; margin-bottom: 14px; }
  .tabs button { border: 0; background: none; border-radius: 7px; padding: 6px; cursor: pointer; color: #52525B; }
  .tabs button[aria-pressed=true] { background: #FFF; color: #18181B; font-weight: 580; box-shadow: 0 1px 2px #0000001F; }
  .kind { width: 100%; padding: 8px 10px; border: 1px solid #C9C9D0; border-radius: 8px; background: #FFF; margin-bottom: 12px; }
  .tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .tiles[data-wide] { grid-template-columns: 1fr; }
  .tile { position: relative; border: 1px solid #E4E4E7; border-radius: 10px; overflow: hidden; background: #FFF; }
  .tile:hover { border-color: #A1A1AA; }
  .tile[data-on] { border-color: #1769E0; box-shadow: 0 0 0 1px #1769E0; }
  .tile .show { height: 84px; display: grid; place-items: center; padding: 10px; background: #FAFAFA; overflow: hidden; pointer-events: none; }
.tiles[data-wide] .show > * { width: 100%; }
.tile .show > * { max-width: 100%; zoom: 0.8; }
  .tile p { margin: 0; padding: 8px 10px; font-weight: 560; border-top: 1px solid #EEEEF0; }
  .tile > button { position: absolute; inset: 0; border: 0; background: none; cursor: pointer; border-radius: 10px; }
  .tile > button:focus-visible { outline-offset: -3px; }
  .line { padding: 5px 0; }
  .line .row { display: grid; grid-template-columns: 128px auto minmax(0, 1fr) auto; align-items: center; gap: 6px; }
  .line label { color: #3F3F46; }
  .line[data-on] label { color: #1769E0; font-weight: 560; }
  .line input[type=text] { grid-column: 3; width: 100%; min-width: 0; padding: 5px 8px; border: 1px solid transparent; border-radius: 7px; background: #F4F4F5; }
  .line input[type=text]:hover { border-color: #C9C9D0; }
  .line input[type=color] { width: 28px; height: 28px; padding: 0; border: 1px solid #C9C9D0; border-radius: 7px; background: none; cursor: pointer; overflow: hidden; }
  .line input[type=color]::-webkit-color-swatch-wrapper { padding: 0; }
  .line input[type=color]::-webkit-color-swatch { border: 0; }
  .line input[type=range] { width: 100%; height: 18px; margin: 4px 0 0; accent-color: #18181B; display: block; }
  .line .quiet { padding: 4px 6px; font-size: 13px; }
  .line .aligns { grid-column: 2 / 4; grid-template-columns: repeat(3, 1fr); margin: 0; }
  .line .aligns button { padding: 4px 2px; font-size: 13px; }
  .hint { color: #52525B; margin: 4px 0 0; font-size: 13px; }
  .bad { color: #B4231A; margin: 4px 0 0; font-size: 13px; }
  .panel [aria-invalid=true] { border-color: #B4231A !important; }
  .add { display: flex; gap: 8px; margin-top: 12px; }
  .add input { flex: 1; min-width: 0; padding: 7px 10px; border: 1px solid #C9C9D0; border-radius: 8px; }
  .sent { border-top: 1px solid #EEEEF0; margin-top: 18px; padding-top: 12px; }
  .sent p { margin: 0 0 8px; }
  .sent small { display: block; color: #52525B; font-size: 13px; }
  .foot { border-top: 1px solid #E4E4E7; padding: 12px 16px 14px; }
  .foot p { margin: 0 0 10px; color: #52525B; font-size: 13px; }
  .say { display: flex; align-items: center; justify-content: space-between; margin: 0 0 10px; padding: 3px 4px 3px 12px; background: #F4F4F5; border-radius: 8px; font-weight: 550; }
  .say .quiet:hover { background: #E4E4E7; }
  .foot .row { display: flex; gap: 8px; }
  .main { flex: 1; border: 0; background: #18181B; color: #FFF; border-radius: 8px; padding: 9px 12px; cursor: pointer; font-weight: 560; }
  .main:hover { background: #3F3F46; }
  .main:disabled { background: #E4E4E7; color: #71717A; cursor: default; }
  .launcher { position: fixed; z-index: 2147483646; right: 20px; bottom: 20px; border: 0; background: #18181B; color: #FFF; border-radius: 10px; padding: 10px 16px 10px 13px; display: flex; align-items: center; gap: 8px; font-weight: 600; cursor: pointer; box-shadow: 0 4px 14px #00000033; }
  .box { position: fixed; z-index: 2147483645; pointer-events: none; border: 2px solid #1769E0; border-radius: 4px; }
  .box span { position: absolute; left: -2px; bottom: 100%; margin-bottom: 4px; background: #1769E0; color: #FFF; padding: 2px 8px; border-radius: 5px; font-size: 13px; white-space: nowrap; }
  .box[data-low] span { bottom: auto; top: 100%; margin: 4px 0 0; }
  @media (max-width: 760px) {
    .panel { inset: auto 0 0 0; width: auto; height: 52vh; border-left: 0; border-top: 1px solid #D4D4D8; border-radius: 14px 14px 0 0; box-shadow: 0 -8px 30px #00000024; }
    .panel :where(input, select) { font-size: 16px !important; }
  }
  ` + DATA.components.map((c) => hoverable(c.css)).join("\n")), box, launcher, panel);

  let open = false;
  let selecting = false;
  let pane: "replace" | "adjust" = "replace";
  let bridge: "off" | "ready" | "agent" | "listening" = "off";
  let sending = "";

  function toggle(on: boolean) {
    open = on;
    launcher.hidden = on;
    panel.hidden = !on;
    document.documentElement.style.marginRight = on && wide() ? `${WIDTH}px` : "";
    document.documentElement.style.paddingBottom = on && !wide() ? "52vh" : "";
    selecting = on && !picked;
    render();
  }
  function outline(el: HTMLElement | null, name = "") {
    box.hidden = !el || !open;
    if (!el || !open) return;
    const r = el.getBoundingClientRect();
    Object.assign(box.style, { left: `${r.left - 3}px`, top: `${r.top - 3}px`, width: `${r.width + 6}px`, height: `${r.height + 6}px` });
    box.toggleAttribute("data-low", r.top < 34);
    boxName.textContent = name;
  }
  const refresh = () => { if (!selecting) outline(picked && live(), picked?.title); };

  function render() {
    if (!open) return outline(null);
    const at = panel.querySelector(".scroll")?.scrollTop ?? 0;
    const count = drafts.length;
    panel.replaceChildren(
      h("div", { class: "top" }, h("strong", {}, h("img", { src: LOGO, alt: "", width: "24" }), "BlueKit"),
        h("button", { class: "pick", type: "button", "aria-pressed": String(selecting), onclick: () => { selecting = !selecting; render(); } }, selecting ? "Picking…" : "Pick element"),
        h("button", { class: "quiet", type: "button", onclick: () => toggle(false) }, "Close")),
      h("div", { class: "scroll" }, picked ? editor() : emptyView(), sentView()),
      h("div", { class: "foot" },
        h("p", { role: "status" }, sending || status()),
        !sending && (bridge === "ready" || bridge === "agent") && h("div", { class: "say" }, h("span", {}, WATCH), h("button", { class: "quiet", type: "button", onclick: copy }, copied ? "Copied" : "Copy")),
        h("div", { class: "row" },
          h("button", { class: "main", type: "button", disabled: !count || bridge === "off", onclick: send }, `Send to agent${count ? ` (${count})` : ""}`),
          count > 0 && h("button", { class: "quiet", type: "button", onclick: () => { [...drafts].forEach(discard); picked = null; render(); } }, "Discard"))),
    );
    const scroll = panel.querySelector(".scroll");
    if (scroll) scroll.scrollTop = at;
    refresh();
  }
  /** The one message that picks up what's waiting and everything sent after it. */
  const WATCH = "Watch BlueKit.";
  let copied = false;
  function status() {
    if (bridge === "off") return "BlueKit isn't running. Start your agent in this project.";
    if (bridge === "listening") return "Your agent is watching. It applies each change when you send it.";
    const count = sent.filter((c) => c.status === "waiting").length;
    return count ? `${count === 1 ? "1 change is" : `${count} changes are`} waiting. To apply ${count === 1 ? "it" : "them"}, and each one you send after, tell your agent:` : "To have each change applied when you send it, tell your agent once:";
  }
  async function copy() {
    try { await navigator.clipboard.writeText(WATCH); } catch { return; }
    copied = true; render();
    setTimeout(() => { copied = false; render(); }, 2000);
  }
  const emptyView = () => h("div", { class: "empty" }, h("b", {}, "Click something in your app"), "Swap it for a component from the library, or change its size, colour and corners.");
  const sentView = () => sent.length > 0 && h("div", { class: "sent" }, sent.slice(-5).reverse().map((c) =>
    h("p", {}, `${{ waiting: "Waiting", working: "Working on it", done: "Done", failed: "Couldn't do it" }[c.status]}: ${c.text || c.tag}`, c.summary && h("small", {}, c.summary))));

  function editor() {
    const draft = current();
    const tab = (id: typeof pane, label: string) => h("button", { type: "button", "aria-pressed": String(pane === id), onclick: () => { pane = id; render(); } }, label);
    return h("div", {},
      h("div", { class: "chosen" }, h("span", {}, draft.title),
        h("button", { class: "quiet", type: "button", onclick: () => { const up = draft.el.parentElement; if (up && up !== document.body) pick(up); } }, "Select parent")),
      h("div", { class: "tabs" }, tab("replace", "Replace"), tab("adjust", "Adjust")),
      pane === "replace" ? tiles() : adjust());
  }
  function tiles() {
    const draft = current();
    const kind = draft.shown ?? draft.kind ?? "button";
    const font = getComputedStyle(draft.el).fontFamily;
    const say = words(kind);
    if (say.label.length > 18) say.label = say.label.slice(0, 17) + "…";
    say.body = kind === "input" ? say.body || say.label : "";
    say.hidden = kind === "input";
    const TONES: [Tone, string][] = [["info", "Information"], ["success", "Success"], ["warning", "Warning"], ["error", "Error"]];
    return h("div", {},
      h("select", { class: "kind", "aria-label": "Kind of component", onchange: (e) => { draft.shown = e.target.value as KindId; render(); } },
        Object.entries(DATA.kinds).map(([id, k]) => h("option", { value: id, selected: id === kind }, k.label))),
      kind === "alert" && h("select", { class: "kind", "aria-label": "Tone", onchange: (e) => { draft.tone = e.target.value as Tone; if (draft.clone) setTone(draft.clone, draft.tone); render(); } },
        TONES.map(([id, label]) => h("option", { value: id, selected: id === draft.tone }, label))),
      h("div", { class: "tiles", "data-wide": kind === "alert" || kind === "input" },
        h("div", { class: "tile", "data-on": !draft.component }, h("div", { class: "show" }, "Your original"), h("p", {}, "Original"), h("button", { type: "button", "aria-label": "Keep the original", onclick: () => replace(null) })),
        DATA.components.filter((c) => c.kind === kind).map((c) => {
          const sample = build(c, say, draft.tone);
          sample.inert = true;
          const show = h("div", { class: "show" }, sample);
          show.style.fontFamily = font;
          return h("div", { class: "tile", "data-on": draft.component === c.id }, show, h("p", { title: c.note }, c.name),
            h("button", { type: "button", "aria-label": `Use ${c.name}. ${c.note}`, title: c.note, onclick: () => replace(c) }));
        })));
  }
  const hex = (value: string) => {
    const m = value.match(/^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/);
    if (!m) return value;
    if (m[4] === "0") return "transparent";
    return "#" + [m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("").toUpperCase() + (m[4] ? Math.round(Number(m[4]) * 255).toString(16).padStart(2, "0").toUpperCase() : "");
  };
  function adjust() {
    const draft = current();
    const names = [...new Set([...Object.keys(PROPERTIES).filter((p) => PROPERTIES[p].main), ...Object.keys(draft.styles)])];
    const bad = h("p", { class: "bad", role: "alert" });
    const input = h("input", { type: "text", "aria-label": "Add a line", placeholder: "margin-left: 10px", spellcheck: "false" });
    const showText = Boolean(draft.component) || onlyText(draft.el);
    return h("div", {},
      showText && textLine(),
      names.map(line),
      h("form", { class: "add", onsubmit: (e) => {
        e.preventDefault();
        const m = input.value.trim().replace(/;$/, "").match(/^([a-z-]+)\s*:\s*(.+)$/i);
        if (!m) { bad.textContent = "Write it like margin-left: 10px"; return; }
        const [property, value] = [m[1].toLowerCase(), m[2]];
        const problem = checkLine(property, value) ?? (CSS.supports(property, value) ? null : `"${value}" doesn't work for ${property}.`);
        if (problem) { bad.textContent = problem; return; }
        setStyle(property, value);
        render();
      } }, input, h("button", { class: "pick", type: "submit" }, "Add")), bad);
  }
  function textLine() {
    const draft = current();
    const input = h("input", { type: "text", id: "bk-text", value: draft.component ? words(DATA.components.find((c) => c.id === draft.component)?.kind ?? "button").label : draft.text ?? draft.original, oninput: (e) => { setText(e.target.value); foot(); refresh(); } });
    return h("div", { class: "line" }, h("div", { class: "row" }, h("label", { for: "bk-text" }, draft.component?.endsWith("-input") ? "label" : "text"), input));
  }
  function alignLine() {
    const draft = current();
    const now = draft.styles["text-align"] ?? getComputedStyle(styled()).textAlign.replace(/^-webkit-/, "").replace("start", "left").replace("end", "right");
    return h("div", { class: "line", "data-on": "text-align" in draft.styles },
      h("div", { class: "row" }, h("label", { id: "bk-align" }, "text-align"),
        h("div", { class: "tabs aligns", role: "group", "aria-labelledby": "bk-align" },
          ["left", "center", "right"].map((side) => h("button", { type: "button", "aria-pressed": String(now === side), onclick: () => { setStyle("text-align", side); render(); } }, side[0].toUpperCase() + side.slice(1)))),
        "text-align" in draft.styles && h("button", { class: "quiet", type: "button", "aria-label": "Reset text-align", onclick: () => { setStyle("text-align", null); render(); } }, "Reset")),
      "text-align" in draft.styles && kindOf(draft.el) !== "input" && isSnug() && h("p", { class: "hint" }, "The text already fills this. Make the width bigger to see it move."));
  }
  function line(property: string): HTMLElement {
    const draft = current();
    if (PROPERTIES[property].type === "align") return alignLine();
    const { type, min = 0, max = 100 } = PROPERTIES[property];
    const id = `bk-${property}`;
    const now = draft.styles[property] ?? hex(getComputedStyle(styled()).getPropertyValue(property));
    const bad = h("p", { class: "bad", hidden: true });
    const wrap = h("div", { class: "line", "data-on": property in draft.styles });
    const reset = h("button", { class: "quiet", type: "button", hidden: !(property in draft.styles), "aria-label": `Reset ${property}`, onclick: () => { setStyle(property, null); render(); } }, "Reset");
    const change = (value: string, from?: HTMLInputElement) => {
      const problem = checkLine(property, value) ?? (CSS.supports(property, value) ? null : `"${value}" doesn't work here.`);
      bad.hidden = !problem;
      bad.textContent = problem ?? "";
      field.setAttribute("aria-invalid", String(Boolean(problem)));
      if (from !== field) field.value = value;
      if (problem) return;
      if (swatch && from !== swatch && /^#[\da-f]{6}$/i.test(value)) swatch.value = value;
      if (range && from !== range) range.value = String(parseFloat(value));
      setStyle(property, value);
      wrap.setAttribute("data-on", "");
      reset.hidden = false;
      foot();
      refresh();
    };
    const field = h("input", { type: "text", id, value: now, spellcheck: "false", oninput: (e) => change(e.target.value.trim(), e.target), onkeydown: (e) => {
      const m = field.value.match(/^(-?[\d.]+)px$/);
      if (!m || !/^Arrow(Up|Down)$/.test(e.key)) return;
      e.preventDefault();
      change(`${+(Number(m[1]) + (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 10 : 1)).toFixed(2)}px`);
    } });
    const swatch = type === "color" && h("input", { type: "color", "aria-label": `Pick ${property}`, value: /^#[\da-f]{6}/i.test(now) ? now.slice(0, 7) : "#ffffff", oninput: (e) => change(e.target.value.toUpperCase(), e.target) });
    const range = type === "px" && h("input", { type: "range", "aria-label": `${property} slider`, min: String(min), max: String(max), step: "1", oninput: (e) => change(`${e.target.value}px`, e.target) });
    if (range) range.value = String(parseFloat(now) || 0);
    wrap.append(h("div", { class: "row" }, h("label", { for: id }, property), swatch || h("span"), field, reset), ...(range ? [range] : []), bad);
    return wrap;
  }
  function foot() {
    const main = panel.querySelector<HTMLButtonElement>(".main");
    if (!main) return;
    main.disabled = !drafts.length || bridge === "off";
    main.textContent = `Send to agent${drafts.length ? ` (${drafts.length})` : ""}`;
  }

  /* ---------- Talking to the agent ---------- */

  async function send() {
    const batch = [...drafts];
    sending = "Sending…"; render();
    try {
      const response = await fetch(`${base}/changes`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ changes: batch.map(toChange) }) });
      const data: { ids: number[]; error?: string } = await response.json();
      if (!response.ok) throw new Error(data.error);
      batch.forEach((d, i) => { d.id = data.ids[i]; drafts.splice(drafts.indexOf(d), 1); inFlight.push(d); });
      picked = null;
      sending = "";
    } catch (error) { sending = `That didn't send. ${(error as Error).message}`; }
    render();
    poll();
  }
  const inFlight: Draft[] = [];
  let lastSeen = "";
  async function poll() {
    if (document.hidden) return;
    try {
      const status: BridgeStatus = await (await fetch(`${base}/status`)).json();
      bridge = status.listening ? "listening" : status.agent ? "agent" : "ready";
      sent = status.changes;
      // Once the code has changed, take our stand-in away and show the real thing.
      for (const d of [...inFlight]) {
        const state = sent.find((c) => c.id === d.id)?.status;
        if (state === "done" || state === "failed") { discard(d); inFlight.splice(inFlight.indexOf(d), 1); if (picked === d) picked = null; }
      }
    } catch { bridge = "off"; }
    const seen = JSON.stringify([bridge, sent]);
    // Don't redraw while the person is typing in the panel.
    if (seen !== lastSeen && !root.activeElement?.matches("input, select")) { lastSeen = seen; render(); }
  }

  /* ---------- Picking on the page ---------- */

  const ours = (event: Event) => event.composedPath().includes(host);
  const block = (event: Event) => { if (selecting && !ours(event)) { event.preventDefault(); event.stopImmediatePropagation(); } };
  for (const type of ["pointerdown", "mousedown", "mouseup", "pointerup", "submit"]) window.addEventListener(type, block, true);
  window.addEventListener("click", (event) => {
    if (!selecting || ours(event)) return;
    block(event);
    if (!(event.target instanceof Element)) return;
    const el = target(event.target as HTMLElement);
    if (el === document.body || el === document.documentElement) return;
    selecting = false;
    pick(el);
  }, true);
  window.addEventListener("pointermove", (event) => {
    if (!selecting) return;
    if (ours(event)) return outline(null);
    if (!(event.target instanceof Element)) return outline(null);
    const el = target(event.target as HTMLElement);
    if (el === document.body || el === document.documentElement) outline(null);
    else outline(el, nameOf(el));
  }, true);
  window.addEventListener("keydown", (event) => { if (event.key === "Escape" && selecting) { selecting = false; render(); } }, true);
  window.addEventListener("scroll", refresh, true);
  window.addEventListener("resize", () => { if (open) toggle(true); });
  // In case the app redraws and moves things.
  setInterval(refresh, 400);

  function start() {
    document.head.append(h("style", { "data-bluekit": "" }, libraryCss));
    document.documentElement.append(host);
    toggle(false);
    poll();
    setInterval(poll, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
}

if (!window.__bluekit) {
  window.__bluekit = true;
  run();
}
