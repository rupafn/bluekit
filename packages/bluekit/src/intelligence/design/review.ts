/** What to look at on the real page. BlueKit doesn't open pages itself. The connected agent does this, if it has a browser. */
export const VISUAL_REVIEW = {
  when: "Use this if you can open a browser or take screenshots. If you can't, say which of these weren't checked.",
  honesty: "Don't say you looked at the page if you only read the code.",
  before: ["Open the page as it is now, with real or realistic data.", "Take a screenshot at 375, 768, 1280 and 1440 pixels wide, and keep them to compare."],
  look: [
    { check: "What stands out", how: "Look at the screenshot small or blurred. The first thing you see should be the most important one." },
    { check: "Overflow", how: "At 375 pixels wide, check that document.documentElement.scrollWidth isn't larger than innerWidth. Try long names and long words." },
    { check: "Spacing and alignment", how: "Read the computed margin, padding and left edge of things that sit together, and compare them." },
    { check: "Contrast", how: "Read the computed color and background-color of text, including over photos and in dark mode." },
    { check: "Keyboard", how: "Press Tab from the top to the end. Focus should be visible, in a sensible order, and never stuck." },
    { check: "Dialogs and menus", how: "Open each one with the keyboard. Focus moves in, Escape closes it, and focus goes back." },
    { check: "States", how: "Look at hover, focus, disabled, loading, empty, error and success. Slow the network down to see loading." },
    { check: "Zoom", how: "Zoom to 200%. Nothing should overlap or disappear." },
  ],
  after: ["Take the same screenshots again and compare them side by side.", "Say what you checked, at which sizes, and what you couldn't check."],
};
