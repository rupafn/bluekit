import { screenById, type Screen } from "./screens.ts";
import { ALWAYS_STATES, STATES, type StateId } from "./states.ts";

/** What to look at in the running app. BlueKit doesn't open apps itself. The connected agent does, if it can. */
export const MOBILE_REVIEW = {
  when: "Use this if you can open a simulator, an emulator or a phone, or if the person gives you screenshots. If you can't, say which of these weren't checked.",
  honesty: "Don't say you looked at a screen if you only read its code.",
  before: ["Open each screen as it is now, with real or realistic data.", "Take a screenshot of each one, and keep it to compare."],
  devices: [
    { name: "A small iPhone", about: "375 by 667 points, such as an iPhone SE. It has no notch and little height." }, { name: "A standard iPhone", about: "About 393 by 852 points." }, { name: "A large iPhone", about: "About 430 by 932 points or more. Reach is hardest here." },
    { name: "A small Android phone", about: "360 by 640 dp, with three buttons at the bottom." }, { name: "A standard Android phone", about: "About 412 by 915 dp, with gestures." }, { name: "A tablet", about: "If the app supports one, in both directions." },
  ],
  settings: ["Light and dark", "The largest text size", "Reduce Motion or Remove animations", "VoiceOver or TalkBack", "Long words. German is a good test", "No connection"],
  look: [
    { check: "First glance", how: "Look for two seconds, then look away. What do you remember? It should be what the screen is for." },
    { check: "The main action", how: "Can you find it without reading everything? Is it the only one that looks like that?" },
    { check: "Cut or overlapping text", how: "Try the largest text and a long name. Nothing is cut off, and rows grow." },
    { check: "Edges", how: "Nothing sits under the camera, the corners, the status bar or the home indicator. The last row clears the tab bar." },
    { check: "Keyboard", how: "Open each field. The field, its error and the main button can be seen or reached." },
    { check: "Navigation", how: "Go in and come back with the button, the gesture and Android's back. You land in the same place." },
    { check: "Contrast", how: "Measure text on the real background, including over photos and in dark mode." },
    { check: "Targets", how: "Tap with a thumb while you hold the phone in one hand. Check that neighbours aren't hit." },
    { check: "Density", how: "Count what's visible on the smallest phone. Is anything there only for decoration?" },
    { check: "Scrolling", how: "Does it look like there's more below? Does anything scroll inside something else?" },
    { check: "States", how: "See it empty, loading, failed and offline." },
    { check: "Next to the other screens", how: "Put the screenshots side by side. Titles, buttons, margins and icons match." },
  ],
  after: ["Take the same screenshots again, on the same devices and settings.", "Say what you checked, on which device, and what you couldn't check."],
};

export const statesFor = (screen?: Screen) => ([...new Set<StateId>([...(screen?.states ?? ["empty", "first-time", "success"]), ...ALWAYS_STATES])]).map((id) => ({ state: id, name: STATES[id][0], show: STATES[id][1] }));
/** A checklist for one screen, or for any screen. */
export function reviewScreen(id?: string) {
  const s = id ? screenById(id) : undefined;
  return { screen: s?.name ?? "Any screen", ...(s ? { purpose: s.purpose, ask: s.review } : {}), when: MOBILE_REVIEW.when, honesty: MOBILE_REVIEW.honesty, devices: MOBILE_REVIEW.devices, settings: MOBILE_REVIEW.settings, look: MOBILE_REVIEW.look, states: statesFor(s), before: MOBILE_REVIEW.before, after: MOBILE_REVIEW.after };
}
