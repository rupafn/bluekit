import type { PlatformFacts } from "./index.ts";

/** Numbers and habits that belong to Android. Each one was read on Google's own pages. */
export const android: PlatformFacts = {
  id: "android", name: "Android", unit: "dp",
  target: { recommended: 48, minimum: 48, note: "Google asks for 48 by 48 dp, about 9 mm, with 8 dp or more between targets. The icon can be smaller if its padding makes up the size." },
  text: { body: 16, minimum: 12, scale: "Text sizes are in sp, so they follow the person's font size.", note: "Body text shouldn't go under 12 sp. 16 is a common body size, and a convention." },
  contrast: "4.5 to 1 for text under 18 sp, or under 14 sp in bold. 3 to 1 for larger text and for icons.",
  navigation: ["A navigation bar holds three to five destinations at the same level.", "On large screens it becomes a rail at the side.", "A drawer can hold more, but it's harder to reach.", "Back works from both edges and from a button. It has to do what people expect everywhere.", "Predictive back shows where back leads. Don't put gestures or drag handles under the edges.", "The most important action can be a floating button. Leave it out if there isn't one."],
  feel: ["A ripple shows where a press landed.", "Content runs edge to edge, behind the system bars, so insets matter at the top and the bottom."],
  settings: ["Font size", "Display size", "Bold text", "High contrast text", "Remove animations", "TalkBack", "Switch Access"],
  refs: ["android-accessibility", "android-touch-target", "android-navigation", "android-back", "android-gestures"],
};
