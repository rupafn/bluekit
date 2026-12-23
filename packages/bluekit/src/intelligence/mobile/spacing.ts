import { g } from "./guides.ts";
const s = g("spacing");

/** A small scale is easier to keep to than a long one. */
export const SPACING = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const RADIUS = { none: 0, sm: 4, md: 8, lg: 14, full: 999 } as const;

export const spacing = [
  s("spacing-scale", "Choose from a short scale", "Use a few steps for all space, such as 4, 8, 12, 16, 24, 32 and 48.", "Small random differences look like mistakes, and nobody can say which one is right.", "c code", { rn: "Export a spacing object, and use its names in StyleSheet.", rules: ["spacing-scale"], tags: "gap padding margin" }),
  s("screen-margin", "One margin at the sides", "Keep the same margin on every screen, often 16 to 24. Let pictures and lists run to the edge if it helps.", "The left edge is the line people read down.", "c code", { rn: "Put paddingHorizontal in one Screen component.", tags: "edge side width" }),
  s("rhythm", "More space between groups than inside them", "Make the gap between groups at least one and a half times the gap inside them.", "If the two are the same, people have to read to find out what belongs together.", "r device", { refs: ["wagemans-2012"], rn: "Use gap on the parent rather than margins on the children.", tags: "group vertical section" }),
  s("flat-first", "Try it without a box", "Use space, a heading or a line before you add a card. Keep cards for things people open, move or compare.", "Every box costs about 32 points of width on a phone, and boxes in boxes cost it twice.", "c code", { rules: ["nested-cards"], tags: "card container surface flat" }),
];
