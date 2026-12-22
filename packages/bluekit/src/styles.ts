import type { Styles } from "./types.ts";

export type Property = { type: "color" | "px" | "text" | "align"; min?: number; max?: number; main?: true };

/** The CSS a person may change in the panel. min and max are for the slider. */
export const PROPERTIES: Record<string, Property> = {
  "background-color": { type: "color", main: true },
  color: { type: "color", main: true },
  "border-radius": { type: "px", min: 0, max: 40, main: true },
  "font-size": { type: "px", min: 10, max: 48, main: true },
  "font-weight": { type: "text", main: true },
  "text-align": { type: "align", main: true },
  padding: { type: "text", main: true },
  width: { type: "px", min: 0, max: 800, main: true },
  height: { type: "px", min: 0, max: 200 },
  "border-color": { type: "color" }, "border-width": { type: "px", min: 0, max: 8 }, border: { type: "text" },
  "box-shadow": { type: "text" }, margin: { type: "text" },
  "margin-top": { type: "px", min: -40, max: 80 }, "margin-right": { type: "px", min: -40, max: 80 },
  "margin-bottom": { type: "px", min: -40, max: 80 }, "margin-left": { type: "px", min: -40, max: 80 },
  gap: { type: "px", min: 0, max: 60 }, "line-height": { type: "text" }, "letter-spacing": { type: "px", min: -3, max: 6 },
  opacity: { type: "text" }, "max-width": { type: "text" }, "min-height": { type: "text" },
};

export function checkLine(property: string, value: string): string | null {
  const kind = PROPERTIES[property];
  if (!kind) return `"${property}" can't be changed here.`;
  if (!String(value).trim()) return "Add a value.";
  if (String(value).length > 160 || !/^[#\w\s.,%()+*/-]+$/.test(value) || /url|expression|\/\*|\*\//i.test(value)) return `"${value}" isn't a value I can use.`;
  if (kind.type === "align" && !["left", "center", "right"].includes(value)) return "Use left, center or right.";
  if (kind.type === "px" && /^-?\d*\.?\d+$/.test(value) && Number(value) !== 0) return `Add a unit, such as ${value}px.`;
  return null;
}

/** Buttons are flex boxes, so moving their text also needs justify-content. */
export const JUSTIFY: Record<string, string> = { left: "flex-start", center: "center", right: "flex-end" };
export const withAlign = (css: string, styles: Styles): Styles =>
  styles["text-align"] && /display: inline-flex;/.test(css) ? { ...styles, "justify-content": JUSTIFY[styles["text-align"]] } : styles;

/** Writes edits into a component's own rule, so its CSS stays plain and readable. */
export const applyStyles = (css: string, className: string, styles: Styles) => applyRule(css, `.${className}`, styles);

/** The same for any plain rule in the file, such as ".bk-card-foot". Adds the rule at the end if there isn't one yet. */
export function applyRule(css: string, selector: string, styles: Styles) {
  const rule = new RegExp(`(^|\\n)${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\{\\n([\\s\\S]*?)\\n\\}`);
  if (!rule.test(css)) {
    const lines = Object.entries(styles).map(([property, value]) => `  ${property}: ${value};\n`);
    return lines.length ? `${css.trimEnd()}\n\n${selector} {\n${lines.join("")}}\n` : css;
  }
  for (const [property, value] of Object.entries(withAlign(css.match(rule)?.[2] ?? "", styles))) {
    css = css.replace(rule, (_, start: string, body: string) => {
      const line = new RegExp(`(^|\\n)  ${property}: [^;]*;`);
      const next = line.test(body) ? body.replace(line, (__, s: string) => `${s}  ${property}: ${value};`) : `${body}\n  ${property}: ${value};`;
      return `${start}${selector} {\n${next}\n}`;
    });
  }
  return css;
}
