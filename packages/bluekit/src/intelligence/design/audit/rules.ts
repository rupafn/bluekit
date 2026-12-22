import type { Styles } from "./css.ts";
import { classColor, contrast, resolveVar, toHex, toRgb } from "./color.ts";
import { ancestors, canMeet, isIcon, isKnownIcon, isNode, nameFromContent, walk, type Element, type Parsed, type Value } from "./parse.ts";
import type { Confidence, Finding, FindingCategory, Severity } from "./types.ts";

type Draft = Pick<Finding, "issue"> & Partial<Pick<Finding, "category" | "severity" | "confidence" | "explanation" | "recommendation" | "component" | "after" | "evidence">>;
export type Context = { file: Parsed; styles: Styles; report: (rule: RuleId, el: Element, draft: Draft) => void };
type RuleInfo = { title: string; category: FindingCategory; severity: Severity; confidence: Confidence; principle: string; explanation: string; recommendation: string; reference: { title: string; url?: string } };

const wcag = (criterion: string, anchor: string) => ({ title: `WCAG 2.2, ${criterion}`, url: `https://www.w3.org/TR/WCAG22/#${anchor}` });
const APG = { title: "ARIA Authoring Practices Guide", url: "https://www.w3.org/WAI/ARIA/apg/" };
const HTML = (what: string, url: string) => ({ title: `HTML Standard, ${what}`, url });
const NNG = { title: "10 Usability Heuristics", url: "https://www.nngroup.com/articles/ten-usability-heuristics/" };
const HOUSE = { title: "BlueKit design guidance. A convention, not a standard." };

/** What each rule means. Its check is below, and can lower the confidence or change the category. */
export const RULES = {
  "button-name": { title: "Button without a name", category: "confirmed", severity: "high", confidence: "high", principle: "wcag", explanation: "A screen reader says “button” and nothing else, so nobody can tell what it does. Voice control can't press it by name either.", recommendation: "Add visible text. If there's only room for an icon, add an aria-label that says what it does.", reference: wcag("4.1.2 Name, Role, Value", "name-role-value") },
  "link-name": { title: "Link without a name", category: "confirmed", severity: "high", confidence: "high", principle: "wcag", explanation: "A screen reader reads out the address, or nothing.", recommendation: "Add text or an aria-label that says where the link goes.", reference: wcag("2.4.4 Link Purpose (In Context)", "link-purpose-in-context") },
  "form-label": { title: "Field without a label", category: "confirmed", severity: "high", confidence: "high", principle: "wcag", explanation: "People using a screen reader hear a field with no question. Clicking the words next to it won't focus it.", recommendation: "Add a label element, and connect it with htmlFor and id.", reference: wcag("3.3.2 Labels or Instructions", "labels-or-instructions") },
  "placeholder-only-label": { title: "Placeholder used as the label", category: "confirmed", severity: "high", confidence: "high", principle: "recognition-over-recall", explanation: "The placeholder goes away as soon as someone types, so they can't check what the field was for.", recommendation: "Add a visible label. Keep the placeholder only for an example.", reference: wcag("3.3.2 Labels or Instructions", "labels-or-instructions") },
  "image-alt": { title: "Image without alt text", category: "confirmed", severity: "high", confidence: "high", principle: "wcag", explanation: "Without alt, some screen readers read out the file name.", recommendation: `Describe what the picture tells people. If it's only decoration, use alt="".`, reference: wcag("1.1.1 Non-text Content", "non-text-content") },
  "positive-tabindex": { title: "Positive tabIndex", category: "confirmed", severity: "medium", confidence: "high", principle: "wcag", explanation: "A tabIndex above 0 jumps ahead of everything else on the page, so focus moves in an order people don't expect.", recommendation: "Use tabIndex={0}, or put the elements in the right order in the code.", reference: wcag("2.4.3 Focus Order", "focus-order") },
  "click-without-keyboard": { title: "Can be clicked, but not reached with a keyboard", category: "confirmed", severity: "high", confidence: "high", principle: "affordances-signifiers", explanation: "People who use a keyboard, a switch or voice control can't use it, and a screen reader doesn't say that it does anything.", recommendation: "Use a button for an action, or a link for a page.", reference: wcag("2.1.1 Keyboard", "keyboard") },
  "heading-order": { title: "Heading levels skip", category: "usability", severity: "low", confidence: "medium", principle: "visual-hierarchy", explanation: "Screen reader users move by heading level, and a gap makes them wonder what they missed. The missing level may be in another component.", recommendation: "Use the next level down, and set the size with CSS.", reference: wcag("1.3.1 Info and Relationships", "info-and-relationships") },
  "empty-heading": { title: "Empty heading", category: "confirmed", severity: "medium", confidence: "high", principle: "wcag", explanation: "It shows up in a screen reader's list of headings with no words.", recommendation: "Remove it, or put the title in it.", reference: wcag("1.3.1 Info and Relationships", "info-and-relationships") },
  "button-type-in-form": { title: "Button may send the form by accident", category: "usability", severity: "medium", confidence: "medium", principle: "error-prevention", explanation: "Inside a form, a button with no type sends the form. This one has its own click action, so it will probably do both.", recommendation: `Add type="button". Keep type="submit" for the one that sends the form.`, reference: HTML("the button element", "https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element") },
  "nested-interactive": { title: "A control inside another control", category: "confirmed", severity: "high", confidence: "high", principle: "aria-practices", explanation: "HTML doesn't allow it. Browsers and screen readers disagree about which one is used.", recommendation: "Put them side by side. For a clickable card, make the title the link and stretch it over the card with CSS.", reference: HTML("content models", "https://html.spec.whatwg.org/multipage/dom.html#interactive-content") },
  "conflicting-semantics": { title: "Role doesn't match the element", category: "confirmed", severity: "medium", confidence: "high", principle: "aria-practices", explanation: "The role tells screen readers one thing, and the element does another.", recommendation: "Use the element that already does the job, and remove the role.", reference: APG },
  "duplicate-id": { title: "The same id twice", category: "confirmed", severity: "medium", confidence: "high", principle: "wcag", explanation: "Labels and links that point to an id only find the first one.", recommendation: "Give each its own id. In a reusable component, use React's useId.", reference: HTML("the id attribute", "https://html.spec.whatwg.org/multipage/dom.html#the-id-attribute") },
  "target-size": { title: "Small click target", category: "manual", severity: "medium", confidence: "medium", principle: "fitts-law", explanation: "It's under 24 by 24 CSS pixels. WCAG 2.2 allows that only in some cases, such as when there's enough space around it or it's inside a sentence.", recommendation: "Make the button larger with padding, and keep the icon the same size. Or check that nothing else is within 24px of its centre.", reference: wcag("2.5.8 Target Size (Minimum)", "target-size-minimum") },
  "text-contrast": { title: "Text is hard to read against its background", category: "confirmed", severity: "high", confidence: "medium", principle: "wcag", explanation: "People with low vision, and anyone in bright light, will struggle to read it.", recommendation: "Make the text darker or the background lighter, until it passes.", reference: wcag("1.4.3 Contrast (Minimum)", "contrast-minimum") },
  "competing-primary-actions": { title: "Several main buttons together", category: "usability", severity: "medium", confidence: "medium", principle: "visual-hierarchy", explanation: "They look equally important, so people have to read them all to find the usual one.", recommendation: "Keep one filled button for what most people want. Make the others quieter.", reference: { title: "Visual Hierarchy in UX: Definition", url: "https://www.nngroup.com/articles/visual-hierarchy-ux-definition/" } },
  "missing-feedback": { title: "No sign that it's working or failed", category: "usability", severity: "medium", confidence: "medium", principle: "feedback", explanation: "This action waits for something, but no loading or error state is visible in the file. People may press again, or think it worked. It could be handled somewhere else.", recommendation: "Show that it's working, stop a second press, and say what to do if it fails.", reference: NNG },
  "token-mismatch": { title: "Typed a value that has a name", category: "visual", severity: "low", confidence: "high", principle: "consistency", explanation: "The project already has a name for this colour. If the token changes, this one won't.", recommendation: "Use the token.", reference: HOUSE },
  "repeated-arbitrary-values": { title: "The same one-off value many times", category: "visual", severity: "low", confidence: "medium", principle: "consistency", explanation: "It works, but it's hard to change in one place.", recommendation: "Give it a name in the project's tokens or theme.", reference: HOUSE },
  "inconsistent-spacing": { title: "Similar things have different spacing", category: "visual", severity: "low", confidence: "low", principle: "proximity", explanation: "They sit next to each other and look alike, so the difference may look like a mistake.", recommendation: "Use the same padding, unless the difference means something.", reference: HOUSE },
  "container-nesting": { title: "A box inside a box", category: "visual", severity: "low", confidence: "medium", principle: "common-region", explanation: "Each border says “this is one thing”. Several around the same content add lines and take space without adding meaning.", recommendation: "Keep the outer box, and separate what's inside with space or a line.", reference: { title: "Common region: A new principle of perceptual grouping", url: "https://doi.org/10.1016/0010-0285(92)90014-S" } },
  "decorative-effects": { title: "Many gradients, glows or blurs", category: "visual", severity: "low", confidence: "low", principle: "aesthetic-usability", explanation: "Used together, they pull attention from the content and make pages look alike. They may be right for this brand.", recommendation: "Keep the ones that belong to the brand or carry meaning. Try the page without the rest.", reference: HOUSE },
  "emoji-as-icon": { title: "Emoji used as an icon", category: "visual", severity: "low", confidence: "medium", principle: "consistency", explanation: "Emoji look different on every device, and screen readers say their full names.", recommendation: "Use the project's icon set, or words.", reference: HOUSE },
} satisfies Record<string, RuleInfo>;
export type RuleId = keyof typeof RULES;

/* ---------- Helpers ---------- */

const text = (v: Value | undefined) => (v?.kind === "text" ? v.value : undefined);
const present = (v: Value | undefined) => v !== undefined && !(v.kind === "text" && !v.value.trim()) && !(v.kind === "boolean" && !v.value);
const isHidden = (el: Element) => { const v = el.attrs.get("aria-hidden"); return (v?.kind === "boolean" && v.value) || text(v) === "true"; };
const named = (el: Element) => present(el.attrs.get("aria-label")) || present(el.attrs.get("aria-labelledby")) || present(el.attrs.get("title"));
const short = (s: string, max = 200) => { const one = s.replace(/\s+/g, " ").trim(); return one.length > max ? `${one.slice(0, max)}…` : one; };
export const openingTag = (file: Parsed, el: Element) => short(file.source.slice(el.node.start, (el.node.openingElement ?? el.node.openingFragment ?? el.node).end));
export const whole = (file: Parsed, el: Element) => { const s = file.source.slice(el.node.start, el.node.end).trim(); return s.length > 320 ? openingTag(file, el) : s; };
const BUTTONS = new Set(["button", "Button", "IconButton"]);
const LINKS = new Set(["a", "Link", "NavLink"]);
/** Turns an icon's name into a guess, such as TrashIcon to "Trash". */
const iconWords = (icon: Element | undefined) => (icon && icon.name !== "svg" ? icon.name.replace(/Icon$|^(Fa|Md|Io|Lu|Fi|Bs|Hi)(?=[A-Z])/g, "").replace(/([a-z])([A-Z])/g, "$1 $2") : "");
const inForm = (el: Element) => [...ancestors(el)].some((a) => a.name === "form" || a.name === "Form");
const isInteractive = (el: Element) => (el.name === "button" || (el.name === "a" && el.attrs.has("href")) || el.name === "select" || el.name === "textarea" || (el.name === "input" && text(el.attrs.get("type")) !== "hidden"));

/* ---------- Checks ---------- */

function names({ file, report }: Context) {
  for (const el of file.elements) {
    const button = BUTTONS.has(el.name), link = LINKS.has(el.name) && (el.attrs.has("href") || el.attrs.has("to"));
    if ((!button && !link) || el.spread || named(el) || isHidden(el) || (el.name === "Link" && el.from === null)) continue;
    const { text: words, unknown, icons } = nameFromContent(el);
    if (words || unknown || el.attrs.has("dangerouslySetInnerHTML") || el.attrs.has("children")) continue;
    if (!el.native && !icons.length) continue;
    const guess = iconWords(icons[0]);
    const sure = el.native && icons.every(isKnownIcon);
    report(link ? "link-name" : "button-name", el, {
      issue: icons.length ? `This ${link ? "link" : "button"} has only an icon, with no name.` : `This ${link ? "link" : "button"} is empty.`,
      confidence: sure ? "high" : "medium", category: sure ? "confirmed" : "manual",
      evidence: whole(file, el),
      after: link ? undefined : whole(file, el).replace(/^<([\w.]+)/, `<$1 aria-label="${guess ? `${guess} …` : "Say what it does"}"`),
    });
  }
}

const FIELD_WRAPPERS = /(Field|FormItem|FormControl|FormGroup|Label|InputGroup|Controller)$/;
function labels({ file, report }: Context) {
  const forIds = new Set<string>();
  for (const el of file.elements) if (el.name === "label" || /Label$/.test(el.name)) {
    const target = el.attrs.get("htmlFor") ?? el.attrs.get("for");
    if (target) forIds.add(target.kind === "code" ? target.source : String(target.value));
  }
  for (const el of file.elements) {
    if (!["input", "select", "textarea"].includes(el.name) || el.spread || named(el) || isHidden(el)) continue;
    const type = el.attrs.get("type");
    if (type?.kind === "code") continue;
    if (["hidden", "submit", "button", "reset", "image"].includes(text(type) ?? "")) continue;
    if (el.attrs.get("hidden") || el.classes.includes("hidden")) continue;
    if ([...ancestors(el)].some((a) => a.name === "label" && (nameFromContent(a).text || nameFromContent(a).unknown || a.children.some((c) => !c.native)))) continue;
    const id = el.attrs.get("id");
    const key = id && (id.kind === "code" ? id.source : String(id.value));
    if (key && forIds.has(key)) continue;
    const placeholder = text(el.attrs.get("placeholder"));
    const wrapper = [...ancestors(el)].find((a) => !a.native && FIELD_WRAPPERS.test(a.name));
    const elsewhere = Boolean(key || wrapper);
    const words = placeholder ?? "";
    const component = el.name === "select" ? "select" : el.name === "textarea" ? "textarea" : /^(checkbox|radio)$/.test(text(type) ?? "") ? (text(type) === "radio" ? "radio-group" : "checkbox") : text(type) === "password" ? "password-field" : "input";
    const field = key && id?.kind !== "code" ? key : text(el.attrs.get("name")) ?? "field";
    report(placeholder && !elsewhere ? "placeholder-only-label" : "form-label", el, {
      issue: elsewhere ? "No label for this field was found in this file." : placeholder ? `The only label is the placeholder “${short(placeholder, 60)}”.` : "This field has no label.",
      ...(elsewhere ? { category: "manual" as const, confidence: "low" as const, severity: "medium" as const, explanation: `${key ? "It has an id, so a label in another file could point to it." : `It's inside ${wrapper!.name}, which may add a label.`} Check on the page: click the label, and the field should get focus.` } : {}),
      component, evidence: whole(file, el),
      after: elsewhere ? undefined : `<label htmlFor="${field}">${words ? words.replace(/[<>{}]/g, "") : "What to enter"}</label>\n${whole(file, el).replace(/^<(\w+)/, key ? "<$1" : `<$1 id="${field}"`)}`,
    });
  }
}

function images({ file, report }: Context) {
  for (const el of file.elements) {
    const next = el.name === "Image" && el.from?.startsWith("next/");
    if ((el.name !== "img" && !next) || el.spread || el.attrs.has("alt") || isHidden(el) || /^(presentation|none)$/.test(text(el.attrs.get("role")) ?? "") || named(el)) continue;
    report("image-alt", el, { issue: "This image has no alt attribute.", after: openingTag(file, el).replace(/^<(\w+)/, `<$1 alt="What the picture shows"`) });
  }
}

const NOT_INTERACTIVE = new Set(["div", "span", "li", "p", "td", "tr", "section", "article", "img", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "header", "footer", "figure", "svg", "main", "aside", "strong", "small", "i", "b"]);
const NATIVE_ROLE: Record<string, string> = { button: "button", link: "a", checkbox: "input", textbox: "input", heading: "h2", list: "ul", img: "img" };
function keyboard({ file, report }: Context) {
  for (const el of file.elements) {
    const tab = el.attrs.get("tabIndex") ?? el.attrs.get("tabindex");
    const order = tab?.kind === "number" ? tab.value : tab?.kind === "text" ? Number(tab.value) : 0;
    if (order > 0) report("positive-tabindex", el, { issue: `tabIndex is ${order}.`, after: openingTag(file, el).replace(/tab[iI]ndex=(\{\d+\}|"\d+")/, "tabIndex={0}") });

    const click = el.attrs.get("onClick");
    if (NOT_INTERACTIVE.has(el.name) && click && !el.spread && !isHidden(el)) {
      const role = text(el.attrs.get("role"));
      const keys = el.attrs.has("onKeyDown") || el.attrs.has("onKeyUp") || el.attrs.has("onKeyPress");
      const stops = click.kind === "code" && /^\(?\s*\w*\s*\)?\s*=>\s*\{?\s*\w+\.stopPropagation\(\);?\s*\}?$/.test(click.source);
      // Focusing a field when its box is clicked is only a help for the mouse.
      const focuses = click.kind === "code" && /\.focus\(\)/.test(click.source);
      // In a list box, a tree or a grid, one element takes the keys for all the items.
      const managed = /^(option|treeitem|row|gridcell|menuitem|menuitemradio|menuitemcheckbox)$/.test(role ?? "");
      const passive = role === "presentation" || role === "none" || focuses || managed;
      const inner = (function has(e: Element): boolean { return e.children.some((c) => isInteractive(c) || BUTTONS.has(c.name) || LINKS.has(c.name) || has(c)); })(el);
      const backdrop = [...el.classes].some((c) => /backdrop|overlay/i.test(c)) || (el.classes.includes("fixed") && el.classes.includes("inset-0"));
      if (!stops && !passive && !(keys && tab && role)) {
        const partial = keys || (tab && role);
        const maybe = inner || backdrop || partial;
        report("click-without-keyboard", el, {
          issue: partial ? `This ${el.name} has a click action and is missing ${!tab ? "tabIndex" : !role ? "a role" : "a key handler"}.` : `This ${el.name} has a click action, but it isn't a control.`,
          ...(maybe && !partial ? { category: "usability" as const, confidence: "medium" as const, severity: "medium" as const, explanation: backdrop ? "Clicking the backdrop to close is a shortcut. That's fine if Escape and a visible close button work too." : "There's a real control inside it, so people may have another way. Check that the same action works from a keyboard." } : {}),
          component: inner || backdrop ? undefined : "button",
          after: maybe ? undefined : whole(file, el).replace(new RegExp(`^<${el.name}\\b`), `<button type="button"`).replace(new RegExp(`</${el.name}>$`), "</button>"),
        });
      }
    }
  }
}

function semantics({ file, report }: Context) {
  for (const el of file.elements) {
    if (isInteractive(el)) {
      const outer = [...ancestors(el)].find((a) => a.name === "button" || (a.name === "a" && a.attrs.has("href")) || (a.name === "Link" && a.from !== null));
      if (outer) report("nested-interactive", el, { issue: `This ${el.name} is inside a ${outer.name}.`, evidence: whole(file, outer) });
    }
    const role = text(el.attrs.get("role"));
    if (role && el.native) {
      if (el.name === "a" && el.attrs.has("href") && role === "button") report("conflicting-semantics", el, { issue: "A link says it's a button.", explanation: "Screen readers tell people to press Space, but Space does nothing on a link.", recommendation: "If it goes to a page, remove the role. If it does something, use a button.", component: "link" });
      else if (el.name === "button" && role === "link") report("conflicting-semantics", el, { issue: "A button says it's a link.", recommendation: "Use a link with an href, so people can open it in a new tab." });
      else if (/^h[1-6]$/.test(el.name) && /^(button|link|tab)$/.test(role)) report("conflicting-semantics", el, { issue: `A heading says it's a ${role}.`, recommendation: "Put a button inside the heading.", component: "accordion" });
      else if (el.name === "div" && role === "dialog" && !el.attrs.has("aria-modal") && !el.attrs.has("aria-label") && !el.attrs.has("aria-labelledby") && !el.spread) report("conflicting-semantics", el, { issue: "This dialog has no name.", category: "confirmed", recommendation: "Point aria-labelledby at its title, or use a dialog element.", component: "dialog" });
      else if (role in NATIVE_ROLE && NATIVE_ROLE[role] === el.name && el.name !== "input") report("conflicting-semantics", el, { issue: `role="${role}" repeats what ${el.name} already says.`, severity: "low", category: "visual", explanation: "It does no harm, but it isn't needed.", recommendation: "Remove the role." });
    }
    if (isHidden(el) && isInteractive(el)) {
      const tab = el.attrs.get("tabIndex");
      if (!(tab?.kind === "number" && tab.value < 0) && !el.attrs.has("disabled") && !el.spread) report("conflicting-semantics", el, { issue: "It's hidden from screen readers, but people can still tab to it.", severity: "high", explanation: "Focus lands on something that isn't announced.", recommendation: "Remove aria-hidden, or add tabIndex={-1}.", });
    }
  }
}

function headings({ file, report }: Context) {
  let last: { level: number; el: Element } | null = null;
  for (const el of file.elements) {
    const level = Number(el.name.match(/^h([1-6])$/)?.[1]);
    if (!level) continue;
    const { text: words, unknown, icons } = nameFromContent(el);
    if (!words && !unknown && !icons.length && !el.spread && !named(el) && !el.attrs.has("dangerouslySetInnerHTML")) report("empty-heading", el, { issue: `This h${level} is empty.` });
    if (last && last.el.component === el.component && canMeet(last.el, el) && ![...ancestors(el)].some((a) => !a.native && a.name && (a.attrs.has("title") || a.attrs.has("heading"))) && level > last.level + 1)
      report("heading-order", el, { issue: `An h${level} comes after an h${last.level}.`, after: whole(file, el).replace(new RegExp(`^<h${level}`), `<h${last.level + 1}`).replace(new RegExp(`</h${level}>$`), `</h${last.level + 1}>`) });
    last = { level, el };
  }
}

function forms({ file, report }: Context) {
  for (const el of file.elements) {
    if (el.name !== "button" || el.spread || el.attrs.has("type") || el.attrs.has("formAction") || !inForm(el) || !el.attrs.has("onClick")) continue;
    report("button-type-in-form", el, { issue: "This button is in a form, has a click action and has no type.", evidence: whole(file, el), after: whole(file, el).replace(/^<button/, `<button type="button"`) });
  }
}

function ids({ file, report }: Context) {
  const seen = new Map<string, Element[]>();
  for (const el of file.elements) {
    const id = text(el.attrs.get("id"));
    if (!id || !el.native) continue;
    const before = seen.get(id) ?? [];
    const twin = before.find((b) => canMeet(b, el));
    if (twin) report("duplicate-id", el, { issue: `The id “${short(id, 40)}” is also on line ${twin.line}.`, ...(twin.component !== el.component ? { category: "manual" as const, confidence: "low" as const, explanation: "They're in different components. It's only a problem if both are on the page together." } : {}) });
    else if (el.inLoop) report("duplicate-id", el, { issue: `The id “${short(id, 40)}” is repeated for every item in the list.`, ...(el.branches.some((b) => !b.startsWith("return-")) ? { category: "manual" as const, confidence: "low" as const, explanation: "It's behind a condition, so it may only appear once. Check that it does." } : {}) });
    seen.set(id, [...before, el]);
  }
}

/* ---------- Looks ---------- */

const SCALE = (n: string) => (n === "px" ? 1 : /^[\d.]+$/.test(n) ? Number(n) * 4 : null);
const px = (value: string | undefined) => { const m = value?.match(/^([\d.]+)(px|rem)?$/); return m ? Number(m[1]) * (m[2] === "rem" ? 16 : 1) : null; };
function sizeOf(el: Element, styles: Styles): { width: number | null; height: number | null } {
  let width: number | null = null, height: number | null = null;
  for (const cls of el.classes) {
    const rule = styles.classes.get(cls);
    if (rule) { width = px(rule.get("width")) ?? width; height = px(rule.get("height")) ?? height; if ([...rule.keys()].some((k) => /^(padding|min-)/.test(k))) return { width: null, height: null }; }
    const m = cls.match(/^(w|h|size)-(?:\[(\d+(?:\.\d+)?(?:px|rem)?)\]|(px|[\d.]+))$/);
    if (m) { const n = m[2] ? px(m[2]) : SCALE(m[3]); if (m[1] !== "h") width = n; if (m[1] !== "w") height = n; }
    if (/^(p[xytrbl]?|min-[wh]|before:|after:)-?/.test(cls) && !/^p[xytrbl]?-0$/.test(cls) && /^(p[xytrbl]?-|min-|before:|after:)/.test(cls)) return { width: null, height: null };
  }
  if (el.style.has("padding") || el.style.has("minWidth") || el.style.has("minHeight")) return { width: null, height: null };
  return { width: px(el.style.get("width")) ?? width, height: px(el.style.get("height")) ?? height };
}
function targets({ file, styles, report }: Context) {
  for (const el of file.elements) {
    if (el.name !== "button" && !(el.name === "a" && el.attrs.has("href"))) continue;
    if (el.dynamicClasses || el.dynamicStyle || el.spread) continue;
    const { width, height } = sizeOf(el, styles);
    if ((width === null || width >= 24) && (height === null || height >= 24)) continue;
    if (!width && !height) continue;
    report("target-size", el, { issue: `This ${el.name === "a" ? "link" : "button"} is ${width ?? "?"} by ${height ?? "?"} pixels.` });
  }
}

type Ink = { value: string; themed: boolean } | "unknown" | null;
function ink(el: Element, kind: "text" | "bg", styles: Styles): Ink {
  const own = el.style.get(kind === "text" ? "color" : "backgroundColor") ?? (kind === "bg" ? el.style.get("background") : undefined);
  if (own) { const v = resolveVar(own, styles.vars); return v && toRgb(v) ? { value: v, themed: false } : "unknown"; }
  if (kind === "bg" && el.classes.some((c) => /^(bg-gradient|bg-linear|bg-radial|bg-\[url|backdrop-)/.test(c))) return "unknown";
  if (kind === "bg" && (el.style.has("backgroundImage") || el.name === "img")) return "unknown";
  let found: Ink = null;
  for (const cls of el.classes) {
    const rule = styles.classes.get(cls);
    const line = rule?.get(kind === "text" ? "color" : "background-color") ?? (kind === "bg" ? rule?.get("background") : undefined);
    if (line) { const v = resolveVar(line, styles.vars); found = v && toRgb(v) ? { value: v, themed: false } : "unknown"; }
    const tw = classColor(cls, kind, styles.vars);
    if (tw) found = tw.value ? { value: tw.value, themed: tw.themed } : cls === "bg-transparent" ? null : "unknown";
  }
  return found ?? (el.dynamicClasses || el.dynamicStyle ? "unknown" : null);
}
const SIZES: Record<string, number> = { "text-xs": 12, "text-sm": 14, "text-base": 16, "text-lg": 18, "text-xl": 20, "text-2xl": 24, "text-3xl": 30, "text-4xl": 36, "text-5xl": 48, "text-6xl": 60, "text-7xl": 72 };
function isLarge(el: Element, styles: Styles) {
  let size: number | null = null, bold = /^h[1-6]$|^strong$|^b$/.test(el.name);
  for (const at of [el, ...ancestors(el)]) {
    for (const cls of at.classes) {
      size ??= SIZES[cls] ?? px(cls.match(/^text-\[([\d.]+(?:px|rem))\]$/)?.[1]) ?? px(styles.classes.get(cls)?.get("font-size"));
      if (/^font-(bold|extrabold|black)$/.test(cls)) bold = true;
    }
    size ??= px(at.style.get("fontSize"));
    if (size !== null) break;
  }
  return size !== null && (size >= 24 || (bold && size >= 18.66));
}
function readable({ file, styles, report }: Context) {
  const done = new Set<string>();
  for (const el of file.elements) {
    if (!el.text && !el.dynamicText) continue;
    if (el.attrs.has("disabled") || isHidden(el) || isIcon(el)) continue;
    const color = ink(el, "text", styles);
    if (!color || color === "unknown") continue;
    let back: Ink = null;
    for (const at of [el, ...ancestors(el)]) {
      if (!at.native && at.name && at !== el) { back = "unknown"; break; }
      if (at.classes.some((c) => c === "absolute" || c === "fixed") && ink(at, "bg", styles) === null) { back = "unknown"; break; }
      back = ink(at, "bg", styles);
      if (back) break;
    }
    if (back === "unknown") continue;
    const need = isLarge(el, styles) ? 3 : 4.5;
    const fg = toRgb(color.value)!;
    if (back) {
      const ratio = contrast(fg, toRgb(back.value)!);
      if (ratio >= need) continue;
      const themed = color.themed || back.themed, close = need - ratio < 0.3;
      const key = `${color.value}/${back.value}`;
      if (done.has(key)) continue;
      done.add(key);
      report("text-contrast", el, {
        issue: `${toHex(fg)} on ${toHex(toRgb(back.value)!)} is ${ratio.toFixed(1)} to 1. It needs ${need} to 1.`,
        confidence: themed ? "medium" : "high", category: themed && close ? "manual" : "confirmed",
        ...(themed ? { explanation: "People with low vision, and anyone in bright light, will struggle to read it. This uses Tailwind's default colours. If your theme changes them, check on the page." } : {}),
      });
    } else {
      const ratio = contrast(fg, [255, 255, 255]);
      const key = `${color.value}/white`;
      // Light text is probably on something dark that we can't see.
      if (ratio >= need || ratio < 1.6 || done.has(key)) continue;
      done.add(key);
      report("text-contrast", el, { issue: `If this is on white, ${toHex(fg)} is ${ratio.toFixed(1)} to 1. It needs ${need} to 1.`, category: "manual", confidence: "low", severity: "medium", explanation: "The background isn't in this file, so this assumes a white page. Check the real one in the browser." });
    }
  }
}

const PRIMARY = /^bg-(primary|brand|accent|(?:blue|indigo|violet|purple|green|emerald|teal|cyan|sky|red|rose|pink|orange|slate|gray|zinc|neutral|stone)-(?:500|600|700|800|900|950)|black)$/;
function looksPrimary(el: Element) {
  if (el.name === "SolidButton" || el.name === "PrimaryButton") return true;
  if (!BUTTONS.has(el.name) && !LINKS.has(el.name)) return false;
  const variant = text(el.attrs.get("variant"));
  if (variant) return /^(primary|default|solid|contained|filled)$/.test(variant);
  if (el.classes.some((c) => /^(btn-primary|button-primary|primary)$/.test(c))) return true;
  return el.classes.some((c) => PRIMARY.test(c)) && el.classes.some((c) => /^text-(white|primary-foreground)$/.test(c));
}
function actions({ file, report }: Context) {
  const groups = new Map<Element, Element[]>();
  for (const el of file.elements) if (looksPrimary(el) && el.parent && !el.inLoop) groups.set(el.parent, [...(groups.get(el.parent) ?? []), el]);
  for (const group of groups.values()) {
    const together = group.filter((el) => canMeet(group[0], el));
    if (together.length < 2) continue;
    report("competing-primary-actions", together[1], { issue: `${together.length} main buttons sit side by side.`, evidence: together.map((el) => openingTag(file, el)).join("\n"), component: together.length > 2 ? "split-button" : "button" });
  }
}

const SAFE_STATE = /load|pend|busy|submitt|saving|sending|status|progress|error|fail|isMutating|inFlight|working|state\b|copied|saved|sent|done|result|message/i;
function feedback({ file, report }: Context) {
  // Any of these can show progress or errors, here or elsewhere.
  if (/useActionState|useFormStatus|useFormState|useTransition|useMutation|useOptimistic|toast|StatusAction|onError|Suspense/.test(file.source)) return;
  for (const el of file.elements) for (const key of ["onClick", "onSubmit"]) {
    const handler = el.attrs.get(key);
    if (handler?.kind !== "code") continue;
    let body = handler.node;
    if (body.type === "Identifier" && el.component) {
      const name = body.name;
      walk(el.component.node, (n) => {
        if (n.type === "FunctionDeclaration" && n.id?.name === name) body = n;
        if (n.type === "VariableDeclarator" && n.id.name === name && isNode(n.init)) body = n.init;
      });
    }
    let waits = false;
    walk(body, (n) => { if (n.type === "AwaitExpression" || (n.type === "CallExpression" && n.callee.type === "Identifier" && n.callee.name === "fetch")) waits = true; });
    if (!waits) continue;
    let shows = false;
    walk(el.component?.node ?? file.ast, (n) => { if (n.type === "CallExpression" && /^(useState|useReducer)$/.test(n.callee.name ?? n.callee.property?.name ?? "")) shows = true; return !shows; });
    const words = file.source.slice(el.component?.node.start ?? 0, el.component?.node.end ?? file.source.length);
    if (shows && SAFE_STATE.test((words.match(/\[\s*(\w+)\s*,/g) ?? []).join(" "))) continue;
    report("missing-feedback", el, { issue: `${key} waits for something, and nothing shows it's working or that it failed.`, component: "action-button" });
  }
}

function tokens({ file, styles, report }: Context) {
  const names = new Map<string, string>();
  for (const [name, value] of styles.vars) { const v = resolveVar(value, styles.vars); const rgb = v && toRgb(v); if (rgb && !names.has(toHex(rgb))) names.set(toHex(rgb), name); }
  const typed = new Map<string, Element[]>();
  for (const el of file.elements) {
    const values = [...el.classes.map((c) => c.match(/^(?:text|bg|border|ring|fill|stroke|from|to|via)-\[(#[\da-f]{3,8})\]$/i)?.[1]), ...[...el.style.entries()].filter(([k]) => /color|background|border|fill|stroke/i.test(k)).map(([, v]) => v)];
    for (const value of values) { const rgb = value && toRgb(value); if (rgb) typed.set(toHex(rgb), [...(typed.get(toHex(rgb)) ?? []), el]); }
  }
  for (const [hex, els] of typed) {
    const name = names.get(hex);
    if (name) report("token-mismatch", els[0], { issue: `${hex} is typed by hand${els.length > 1 ? ` ${els.length} times` : ""}. The project calls it ${name}.`, recommendation: `Use var(${name}).` });
    else if (els.length >= 3) report("repeated-arbitrary-values", els[0], { issue: `${hex} is typed ${els.length} times in this file.` });
  }
  const sizes = new Map<string, Element[]>();
  for (const el of file.elements) for (const c of el.classes) if (/^-?(p|m|gap|space|w|h|text|leading|rounded|top|left)[xytrbl]?-(?:[xy]-)?\[[\d.]+(px|rem)\]$/.test(c)) sizes.set(c, [...(sizes.get(c) ?? []), el]);
  for (const [cls, els] of sizes) if (els.length >= 3) report("repeated-arbitrary-values", els[0], { issue: `${cls} is used ${els.length} times in this file.` });
}

const isBox = (el: Element) => {
  if (/(^|\.)Card$/.test(el.name)) return true;
  if (!["div", "section", "article", "li", "aside"].includes(el.name)) return false;
  const round = el.classes.some((c) => /^rounded(-|$)/.test(c) && !/^rounded-(none|full)$/.test(c));
  const edge = el.classes.some((c) => /^(border|shadow|ring)(-(sm|md|lg|xl|2xl|\d))?$/.test(c)) || (el.style.has("border") || el.style.has("boxShadow"));
  return (round || el.style.has("borderRadius")) && edge;
};
function boxes({ file, report }: Context) {
  for (const el of file.elements) {
    if (!isBox(el)) continue;
    const outer = [...ancestors(el)].filter(isBox);
    if (outer.length !== 1) continue;
    const deeper = (function find(e: Element): boolean { return e.children.some((c) => isBox(c) || find(c)); })(el);
    report("container-nesting", el, { issue: deeper ? "Three or more boxes are inside each other." : `This box is inside another one, from line ${outer[0].line}.`, confidence: deeper ? "medium" : "low" });
  }
  for (const parent of file.elements) {
    const cards = parent.children.filter((c) => isBox(c) && c.native && !c.dynamicClasses);
    if (cards.length < 2) continue;
    const pads = cards.map((c) => c.classes.find((x) => /^p-(\d+(\.\d+)?|\[.+\])$/.test(x)));
    if (pads.every(Boolean) && new Set(pads).size > 1) report("inconsistent-spacing", cards[pads.findIndex((p) => p !== pads[0])], { issue: `Boxes side by side use ${[...new Set(pads)].join(" and ")}.` });
  }
}

const EMOJI = /^[\p{Extended_Pictographic}\uFE0F\u200D\s]+$/u;
function effects({ file, report }: Context) {
  const gradients = file.elements.filter((el) => el.classes.some((c) => /^bg-(gradient|linear|radial|conic)/.test(c)) || /gradient\(/.test(el.style.get("background") ?? el.style.get("backgroundImage") ?? ""));
  const glows = file.elements.filter((el) => el.classes.some((c) => /^(blur-(2xl|3xl|\[)|backdrop-blur)/.test(c)) || el.classes.some((c) => /^shadow-\[.*(rgba|#)/.test(c) || /^shadow-(purple|violet|indigo|blue|fuchsia|pink|cyan)-/.test(c)));
  if (gradients.length + glows.length >= 3 && (gradients.length >= 2 || glows.length >= 2))
    report("decorative-effects", (gradients[0] ?? glows[0])!, { issue: `This file has ${gradients.length} ${gradients.length === 1 ? "gradient" : "gradients"} and ${glows.length} ${glows.length === 1 ? "glow or blur" : "glows or blurs"}.` });
  const emoji = file.elements.filter((el) => el.text && !el.dynamicText && EMOJI.test(el.text) && !el.children.length && !["title"].includes(el.name));
  if (emoji.length) report("emoji-as-icon", emoji[0], { issue: emoji.length === 1 ? "An emoji is used on its own as an icon." : `${emoji.length} elements use an emoji on its own as an icon.` });
}

export const checks = [names, labels, images, keyboard, semantics, headings, forms, ids, targets, readable, actions, feedback, tokens, boxes, effects];
