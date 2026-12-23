import { applyRule } from "../packages/bluekit/src/styles.ts";
import type { Styles } from "../packages/bluekit/src/types.ts";

/** One rule, or several when browsers need their own, such as for a slider's handle. */
export type Part = string | string[];
type Parts = Record<string, Part>;

/** Names starting with "When" are looks that only show at times, so they can't always be seen in the preview. */
const hover = (id: string): Parts => ({ "When pointed at": `.bk-${id}:hover` });
const field = (id: string, wrong: string | null = `.bk-${id}[aria-invalid="true"]`): Parts => ({
  Label: `.bk-${id}-label`, Message: `.bk-${id}-note`, ...(wrong && { "When wrong": wrong, "When wrong, message": `.bk-${id}-note[role="alert"]` }), "Around it": `.bk-${id}-field`,
});
const alert = (id: string): Parts => ({
  Icon: `.bk-${id} svg`, Title: `.bk-${id} .bk-alert-title`, Text: `.bk-${id} .bk-alert-words`, "Close button": `.bk-${id} .bk-alert-close`, "Close icon": `.bk-${id} .bk-alert-close svg`,
  "When good news": `.bk-${id}[data-tone="success"]`, "When a warning": `.bk-${id}[data-tone="warning"]`, "When an error": `.bk-${id}[data-tone="error"]`,
});
const turning = (id: string): Parts => ({ "Slide area": `.bk-${id} > ul`, Slide: `.bk-${id} > ul > li`, Picture: `.bk-${id} img`, Bar: `.bk-${id} > div`, Buttons: `.bk-${id} > div > button`, Arrow: `.bk-${id} > div svg`, Count: `.bk-${id} > div > span` });

/** By component, not by kind, because each style has its own pieces.
 *  The pieces inside a component that the panel can change one by one, by name.
 *  Most point at a plain rule in the component's own CSS file. The rest get one when they're first changed. */
export const parts: Record<string, Parts> = {
  "solid-button": hover("solid-button"), "outline-button": hover("outline-button"), "soft-button": hover("soft-button"), "key-button": hover("key-button"),
  "roll-button": { "Rolling text": ".bk-roll-button > span[data-text]::after", ...hover("roll-button") },
  "fill-button": { "Fill colour": ".bk-fill-button::before", ...hover("fill-button") },
  "bare-button": { Underline: ".bk-bare-button::after", ...hover("bare-button") },
  "status-action": { Words: ".bk-status-action .bk-words > span", Icon: ".bk-status-action svg", Spinner: ".bk-status-action .bk-spin", ...hover("status-action"), "When working": '.bk-status-action[data-state="working"]' },
  "hold-action": { "Filling part": ".bk-hold-action::before", ...hover("hold-action") },
  "confirm-action": { Words: ".bk-confirm-action .bk-words > span", ...hover("confirm-action"), "When asking": ".bk-confirm-action[data-asking]" },
  "copy-action": { Icon: ".bk-copy-action svg", ...hover("copy-action") },
  "note-alert": alert("note-alert"), "outline-alert": alert("outline-alert"), "banner-alert": alert("banner-alert"),
  "toast-alert": { ...alert("toast-alert"), "Time line": ".bk-toast-alert .bk-alert-time" },
  "basic-input": { Placeholder: ".bk-basic-input::placeholder", ...field("basic-input"), ...hover("basic-input") },
  "floating-input": { Label: ".bk-floating-input > span", Text: ".bk-floating-input > input", Placeholder: ".bk-floating-input > input::placeholder", Message: ".bk-floating-input-note", ...hover("floating-input"), "When wrong": '.bk-floating-input:has([aria-invalid="true"])', "When wrong, message": '.bk-floating-input-note[role="alert"]', "Around it": ".bk-floating-input-field" },
  "reveal-input": { "Icon space": ".bk-reveal-input-icon", Icon: ".bk-reveal-input-icon svg", Text: ".bk-reveal-input > input", Placeholder: ".bk-reveal-input > input::placeholder", ...field("reveal-input", '.bk-reveal-input:has([aria-invalid="true"])'), ...hover("reveal-input") },
  "line-input": { "Icon space": ".bk-line-input-icon", Icon: ".bk-line-input-icon svg", Text: ".bk-line-input > input", Placeholder: ".bk-line-input > input::placeholder", ...field("line-input", '.bk-line-input:has([aria-invalid="true"])') },
  "prefix-input": { "Fixed text": ".bk-prefix-input > span", Text: ".bk-prefix-input > input", Placeholder: ".bk-prefix-input > input::placeholder", ...field("prefix-input", '.bk-prefix-input:has([aria-invalid="true"])'), ...hover("prefix-input") },
  "toggle-button": { "When on": '.bk-toggle-button[aria-pressed="true"]', ...hover("toggle-button") },
  "segmented-control": { Choice: ".bk-segmented-control span", "Chosen one": ".bk-segmented-control input:checked + span", "Around a choice": ".bk-segmented-control > label" },
  "button-group": { Button: ".bk-button-group > button", "When pointed at": ".bk-button-group > button:hover" },
  "split-button": { Buttons: ".bk-split-button > button", Line: ".bk-split-button > button + button::before", Arrow: ".bk-split-button i", List: ".bk-split-button-list", "List item": ".bk-split-button-list > button", "When pointed at": ".bk-split-button > button:hover", "Around it": ".bk-split-button-box" },
  textarea: { Placeholder: ".bk-textarea::placeholder", ...field("textarea"), ...hover("textarea") },
  select: { Arrow: ".bk-select-box::after", "Arrow space": ".bk-select-box", ...field("select"), ...hover("select") },
  combobox: { Placeholder: ".bk-combobox::placeholder", List: ".bk-combobox-list", "List item": ".bk-combobox-list > li", Tick: '.bk-combobox-list > li[aria-selected="true"]::after', "When picked by keys": ".bk-combobox-list > li[data-at]", "When nothing matches": ".bk-combobox-list > .bk-combobox-empty", "List space": ".bk-combobox-box", Label: ".bk-combobox-label", "Around it": ".bk-combobox-field" },
  checkbox: { Label: ".bk-checkbox-row", Hint: ".bk-checkbox-row small", Tick: ".bk-checkbox::before", "When ticked": ".bk-checkbox:checked" },
  "radio-group": { Question: ".bk-radio-group > legend", Choice: ".bk-radio-group > label", Hint: ".bk-radio-group small", Circle: ".bk-radio-group input", "Chosen circle": ".bk-radio-group input:checked" },
  switch: { Label: ".bk-switch-row", Hint: ".bk-switch-row small", Knob: ".bk-switch::before", "When on": ".bk-switch:checked" },
  slider: { "Top row": ".bk-slider-top", Label: ".bk-slider-top > label", Number: ".bk-slider-top output", Track: [".bk-slider::-webkit-slider-runnable-track", ".bk-slider::-moz-range-track"], Handle: [".bk-slider::-webkit-slider-thumb", ".bk-slider::-moz-range-thumb"], "Around it": ".bk-slider-field" },
  "number-field": { Number: ".bk-number-field > input", Buttons: ".bk-number-field > button", "When a button is pointed at": ".bk-number-field > button:hover", ...field("number-field", null) },
  "password-field": { Text: ".bk-password-field > input", Button: ".bk-password-field > button", "When the button is pointed at": ".bk-password-field > button:hover", ...field("password-field", ".bk-password-field[data-error]") },
  "code-field": { Box: ".bk-code-field > span", "When typing in a box": ".bk-code-field > input:focus ~ span[data-at]", ...field("code-field", ".bk-code-field[data-error] > span") },
  "date-field": { ...field("date-field"), ...hover("date-field") },
  calendar: { "Top row": ".bk-calendar-top", Month: ".bk-calendar-top > strong", Arrows: ".bk-calendar-top > button", "Days table": ".bk-calendar table", "Day space": ".bk-calendar :is(th, td)", "Day names": ".bk-calendar th", Day: ".bk-calendar td > button", Today: ".bk-calendar td > button[data-today]", "Chosen day": ".bk-calendar td > button[data-chosen]", "Closed day": ".bk-calendar td > button[aria-disabled]", "When pointed at": ".bk-calendar button:hover" },
  "file-drop": { Title: ".bk-file-drop > strong", Hint: ".bk-file-drop > span", "File list": ".bk-file-drop-list", File: ".bk-file-drop-list > li", "File name": ".bk-file-drop-list span", "File size": ".bk-file-drop-list small", Remove: ".bk-file-drop-list button", "When a file is over it": ".bk-file-drop[data-over]", "Around it": ".bk-file-drop-field" },
  rating: { Question: ".bk-rating-field > legend", Star: ".bk-rating svg", "Star space": ".bk-rating > label", "Around it": ".bk-rating-field" },
  "tag-field": { Tag: ".bk-tag-field > span", Remove: ".bk-tag-field button", Text: ".bk-tag-field > input", Placeholder: ".bk-tag-field > input::placeholder", "When a cross is pointed at": ".bk-tag-field button:hover", ...field("tag-field", null) },
  badge: { "When good news": '.bk-badge[data-tone="success"]', "When a warning": '.bk-badge[data-tone="warning"]', "When an error": '.bk-badge[data-tone="error"]' },
  avatar: { Picture: ".bk-avatar > img" },
  "avatar-group": { Photo: ".bk-avatar-group > li" , Letters: ".bk-avatar-group > li > span" },
  card: { Picture: ".bk-card > img", Inside: ".bk-card-body", Title: ".bk-card-body > :is(h2, h3, h4)", Link: ".bk-card a[data-label]", Text: ".bk-card-text", Bottom: ".bk-card-foot", "When pointed at": ".bk-card[data-link]:hover" },
  table: { Title: ".bk-table > caption", Row: ".bk-table tr", Cell: ".bk-table :is(th, td)", "Top row": ".bk-table > thead th", "First cell": ".bk-table > tbody th", "Number cell": ".bk-table [data-number]", "When a row is pointed at": ".bk-table > tbody > tr:hover", "Around it": ".bk-table-box" },
  list: { Row: ".bk-list > li", Words: ".bk-list > li > div", Title: ".bk-list :is(strong, a)", Text: ".bk-list p", End: ".bk-list-after" },
  grid: { Layout: ".bk-grid > ul", Cell: ".bk-grid > ul > li", Title: ".bk-grid :is(h2, h3, h4)", Text: ".bk-grid p", Content: ".bk-grid-content", Picture: ".bk-grid img", "When pointed at": ".bk-grid > ul > li[data-link]:hover" },
  "icon-grid": { Layout: ".bk-icon-grid > ul", Cell: ".bk-icon-grid > ul > li", "Icon box": ".bk-icon-grid-icon", Icon: ".bk-icon-grid-icon svg", Title: ".bk-icon-grid :is(h2, h3, h4)", Text: ".bk-icon-grid p", "When pointed at": ".bk-icon-grid > ul > li[data-link]:hover" },
  "art-grid": { Layout: ".bk-art-grid > ul", Cell: ".bk-art-grid > ul > li", "Art area": ".bk-art-grid-art", "Words area": ".bk-art-grid-words", Title: ".bk-art-grid-words > :is(h2, h3, h4)", Text: ".bk-art-grid-words > p", "When lilac": '.bk-art-grid > ul > li[data-tone="lilac"] > .bk-art-grid-art', "When green": '.bk-art-grid > ul > li[data-tone="green"] > .bk-art-grid-art', "When pink": '.bk-art-grid > ul > li[data-tone="pink"] > .bk-art-grid-art', "When pointed at": ".bk-art-grid > ul > li[data-link]:hover" },
  "line-grid": { Layout: ".bk-line-grid > ul", Cell: ".bk-line-grid > ul > li", Title: ".bk-line-grid :is(h2, h3, h4)", "Large words": ".bk-line-grid strong", Text: ".bk-line-grid p", "When pointed at": ".bk-line-grid > ul > li[data-link]:hover" },
  "photo-grid": { Layout: ".bk-photo-grid > ul", Cell: ".bk-photo-grid > ul > li", Picture: ".bk-photo-grid img", Words: ".bk-photo-grid span", "When pointed at": ".bk-photo-grid a:hover > span" },
  "stretch-grid": { Layout: ".bk-stretch-grid > ul", Cell: ".bk-stretch-grid > ul > li", "Second cell": ".bk-stretch-grid > ul > li:nth-child(4n + 2)", "Third cell": ".bk-stretch-grid > ul > li:nth-child(4n + 3)", "Fourth cell": ".bk-stretch-grid > ul > li:nth-child(4n)", Mark: ".bk-stretch-grid-mark", Icon: ".bk-stretch-grid-mark svg", Title: ".bk-stretch-grid :is(h2, h3, h4)", Text: ".bk-stretch-grid p" },
  stat: { Label: ".bk-stat > dt", Number: ".bk-stat > .bk-stat-value", Change: ".bk-stat > .bk-stat-change", "When good": '.bk-stat > .bk-stat-change[data-tone="good"]', "When bad": '.bk-stat > .bk-stat-change[data-tone="bad"]' },
  "key-hint": { Key: ".bk-key-hint > kbd" },
  progress: { "Top row": ".bk-progress-top", Label: ".bk-progress-top > label", Number: ".bk-progress-top > span", "Filled part": [".bk-progress::-webkit-progress-value", ".bk-progress::-moz-progress-bar"], "Around it": ".bk-progress-field" },
  spinner: { Circle: ".bk-spinner > svg", Label: ".bk-spinner-label" },
  skeleton: { Line: ".bk-skeleton i", Circle: ".bk-skeleton > i[data-round]", "Group of lines": ".bk-skeleton > div" },
  divider: { Words: ".bk-divider > span", Line: ".bk-divider::before,\n.bk-divider::after" },
  "empty-state": { Title: ".bk-empty-state > :is(h2, h3, h4)", Text: ".bk-empty-state > p", Button: ".bk-empty-state > div" },
  timeline: { Step: ".bk-timeline > li", Dot: ".bk-timeline > li::before", "Done dot": ".bk-timeline > li[data-done]::before", Line: ".bk-timeline > li:not(:last-child)::after", Title: ".bk-timeline strong", Time: ".bk-timeline span", Text: ".bk-timeline p" },
  "code-block": { "Top bar": ".bk-code-block > figcaption", Name: ".bk-code-block > figcaption > span", Button: ".bk-code-block button", "Code box": ".bk-code-block > pre", Code: ".bk-code-block code", "When the button is pointed at": ".bk-code-block button:hover" },
  tabs: { "Tab row": ".bk-tabs-list", Tab: ".bk-tabs-list > button", "Chosen tab": '.bk-tabs-list > button[aria-selected="true"]', Page: ".bk-tabs-panel", Text: ".bk-tabs-panel > p", "When a tab is pointed at": ".bk-tabs-list > button:hover" },
  accordion: { Row: ".bk-accordion > details", Question: ".bk-accordion summary", Arrow: ".bk-accordion summary::after", Answer: ".bk-accordion details > div", "Answer text": ".bk-accordion details > div > p", "When a question is pointed at": ".bk-accordion summary:hover" },
  breadcrumb: { Row: ".bk-breadcrumb > ol", Step: ".bk-breadcrumb li", Arrow: ".bk-breadcrumb li + li::before", Link: ".bk-breadcrumb a", "This page": ".bk-breadcrumb [aria-current]", "When a link is pointed at": ".bk-breadcrumb a:hover" },
  pagination: { Row: ".bk-pagination > ul", "Page space": ".bk-pagination li", Page: ".bk-pagination :is(a, button, span)", "This page": '.bk-pagination [aria-current="page"]', "When a page is pointed at": ".bk-pagination :is(a, button):hover" },
  navbar: { Row: ".bk-navbar-row", Name: ".bk-navbar-brand", "Links area": ".bk-navbar nav", "Links row": ".bk-navbar ul", "Link space": ".bk-navbar li", Link: ".bk-navbar li > a", "This page": ".bk-navbar li > a[aria-current]", "Menu button": ".bk-navbar-toggle", "When a link is pointed at": ".bk-navbar li > a:hover" },
  "side-nav": { Group: ".bk-side-nav > div", Heading: ".bk-side-nav p", "Links list": ".bk-side-nav ul", "Link space": ".bk-side-nav li", Link: ".bk-side-nav a", "This page": ".bk-side-nav a[aria-current]", "When a link is pointed at": ".bk-side-nav a:hover" },
  steps: { Row: ".bk-steps > ol", Step: ".bk-steps li", Circle: ".bk-steps-mark", Tick: ".bk-steps-mark > svg", "Circle now": '.bk-steps li[data-state="now"] > .bk-steps-mark', Line: ".bk-steps li:not(:last-child)::after", "Done line": '.bk-steps li[data-state="done"]::after', Words: ".bk-steps li > div", Title: ".bk-steps strong", "Later title": '.bk-steps li[data-state="next"] strong', Text: ".bk-steps p" },
  link: { Icon: ".bk-link > svg", ...hover("link") },
  "command-menu": { Search: ".bk-command-menu input", Placeholder: ".bk-command-menu input::placeholder", List: ".bk-command-menu-list", Heading: ".bk-command-menu-list p", "List item": '.bk-command-menu-list [role="option"]', "Chosen item": '.bk-command-menu-list [aria-selected="true"]', Key: ".bk-command-menu kbd", "When nothing matches": ".bk-command-menu-empty" },
  carousel: { "Slide area": ".bk-carousel > ul", "Slide space": ".bk-carousel > ul > li", Slide: ".bk-carousel > ul > li > *", Bar: ".bk-carousel > div", Buttons: ".bk-carousel > div > button", Count: ".bk-carousel > div > span", "When a button is pointed at": ".bk-carousel > div > button:hover" },
  "dots-carousel": { "Slide area": ".bk-dots-carousel > ul", "Slide space": ".bk-dots-carousel > ul > li", Slide: ".bk-dots-carousel > ul > li > *", "Dot row": ".bk-dots-carousel > div", "Dot space": ".bk-dots-carousel > div > button", Dot: ".bk-dots-carousel i", "Long dot": ".bk-dots-carousel > div > button[aria-current] > i", "When a dot is pointed at": ".bk-dots-carousel > div > button:hover > i" },
  "arrows-carousel": { "Slide area": ".bk-arrows-carousel > ul", "Slide space": ".bk-arrows-carousel > ul > li", Slide: ".bk-arrows-carousel > ul > li > *", Buttons: ".bk-arrows-carousel > button", Arrow: ".bk-arrows-carousel svg", Count: ".bk-arrows-carousel > span", "When a button is pointed at": ".bk-arrows-carousel > button:hover" },
  "strip-carousel": { Strip: ".bk-strip-carousel > ul", "Slide space": ".bk-strip-carousel > ul > li", Slide: ".bk-strip-carousel button", Picture: ".bk-strip-carousel img", "Words area": ".bk-strip-carousel button > span", Title: ".bk-strip-carousel strong", Text: ".bk-strip-carousel small" },
  "fan-carousel": { ...turning("fan-carousel"), "Words area": ".bk-fan-carousel p", Title: ".bk-fan-carousel strong", Text: ".bk-fan-carousel small", "When a button is pointed at": ".bk-fan-carousel > div > button:hover" },
  "curved-carousel": { ...turning("curved-carousel"), Title: ".bk-curved-carousel strong", Number: ".bk-curved-carousel small", "When a button is pointed at": ".bk-curved-carousel > div > button:hover" },
  dialog: { Box: ".bk-dialog-box", Title: ".bk-dialog-box > h2", Inside: ".bk-dialog-body", Text: ".bk-dialog-body > p", Bottom: ".bk-dialog-foot", Close: ".bk-dialog-close", "When the page is behind it": ".bk-dialog::backdrop" },
  drawer: { Box: ".bk-drawer-box", "Top bar": ".bk-drawer-top", Title: ".bk-drawer-top > h2", Close: ".bk-drawer-top > button", Inside: ".bk-drawer-body", Text: ".bk-drawer-body > p", Bottom: ".bk-drawer-foot", "When the page is behind it": ".bk-drawer::backdrop" },
  popover: { Button: ".bk-popover-button", Text: ".bk-popover > p", "When the button is pointed at": '.bk-popover-button:is(:hover, [aria-expanded="true"])', "Around it": ".bk-popover-box" },
  tooltip: { "Around it": ".bk-tooltip-box" },
  menu: { Button: ".bk-menu-button", Arrow: ".bk-menu-button::after", Item: ".bk-menu > button", "Danger item": ".bk-menu > button[data-danger]", "When an item is pointed at": ".bk-menu > button:is(:hover, :focus)", "Around it": ".bk-menu-box" },
  "confirm-dialog": { Title: ".bk-confirm-dialog > h2", Text: ".bk-confirm-dialog > div", Bottom: ".bk-confirm-dialog > footer", Buttons: ".bk-confirm-dialog button", "Main button": ".bk-confirm-dialog button[data-main]", "Danger button": ".bk-confirm-dialog button[data-danger]", "When the page is behind it": ".bk-confirm-dialog::backdrop" },
};

export type PartStyles = Record<string, Styles>;
export const partsOf = (id: string): Parts => parts[id] ?? {};

/** Writes each part's changes into that part's rule. */
export const applyParts = (css: string, id: string, changes: PartStyles) =>
  Object.entries(changes).reduce((out, [part, styles]) => (Object.hasOwn(partsOf(id), part) ? [partsOf(id)[part]].flat().reduce((now, selector) => applyRule(now, selector, styles), out) : out), css);

/** The selectors of a part, one by one. */
export const selectorsOf = (part: Part) => [part].flat().flatMap((s) => s.split(/,\n/));
/** Looks that only show at times. */
export const isMoment = (name: string) => name.startsWith("When ");
/** The element a selector belongs to, without ::before, :hover and the like. */
export const elementOf = (selector: string, moment = false) => {
  const plain = selector.replace(/::[\w-]+$/, "");
  return moment ? plain.replace(/(:hover|:focus|:checked|:is\([^()]*\)|:has\([^()]*\)|\[[^\]]*\])+$/, "") : plain;
};
