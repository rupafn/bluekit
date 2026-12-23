import type { PlatformFacts } from "./index.ts";

/** Numbers and habits that belong to iOS. Each one was read on Apple's own pages. */
export const ios: PlatformFacts = {
  id: "ios", name: "iOS", unit: "pt",
  target: { recommended: 44, minimum: 28, note: "Apple gives 44 by 44 pt as the default control size and 28 by 28 pt as the minimum. Leave about 12 pt around controls with a border and 24 pt around the ones without." },
  text: { body: 17, minimum: 11, scale: "Let text grow by at least 200%.", note: "17 pt is the default size and 11 pt the smallest. Thin weights need to be larger." },
  contrast: "4.5 to 1 up to 17 pt. 3 to 1 at 18 pt, or in bold. Check light and dark, and offer more when Increase Contrast is on.",
  navigation: ["A tab bar is for moving between sections, not for actions.", "Keep the tab bar visible, except under a modal.", "Give every tab a label, one word if possible.", "Avoid tabs that end up under More. Aim for five or fewer.", "Don't hide or disable a tab because it's empty. Say why it's empty.", "Swiping from the left edge goes back. Don't put another gesture there.", "Show one sheet at a time."],
  feel: ["Titles, sheets, switches and pickers come from the system.", "The system's own tab bar has a see-through material. That's native, and not decoration."],
  settings: ["Dynamic Type", "Bold Text", "Increase Contrast", "Reduce Motion", "Reduce Transparency", "VoiceOver", "Voice Control", "Switch Control", "Full Keyboard Access"],
  refs: ["apple-accessibility", "apple-tab-bars", "apple-sheets", "apple-typography", "apple-motion"],
};
