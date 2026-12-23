import { g } from "./guides.ts";
const m = g("motion");
export const motionGuides = [
  m("purpose", "Movement has a job", "It answers a tap, shows where something went, or shows progress. If it does none of these, leave it out.", "Movement is the strongest way to ask for attention.", "h people", { refs: ["apple-motion"], tags: "purpose decoration why" }),
  m("frequent-short", "The more often, the shorter", "Keep things people do many times a day to a colour change or a very short fade.", "A delay of a third of a second is nothing once, and a lot fifty times.", "h device", { refs: ["apple-motion", "nng-animation"], tags: "duration frequent short" }),
  m("interruptible", "A tap always wins", "Never make people wait for an animation. If they tap during it, react from where it is.", "Waiting for decoration feels like a slow app.", "h device", { rn: "Start from the current value. Reanimated does this when you set a new target on a shared value.", tags: "interrupt cancel block" }),
  m("system-transitions", "Let the system move between screens", "Use the platform's own transitions for screens and sheets.", "They run on the main thread, follow the finger, and answer the motion settings.", "c code", { refs: ["rn-performance"], tags: "transition navigation push native" }),
  m("calm-springs", "Springs without the bounce", "Use a spring that settles without going past its end. Keep a visible bounce for play.", "Bouncing says fun. It doesn't suit a bank or a diary, and Apple says to tighten it under Reduce Motion.", "p device", { rn: "withSpring(1, { dampingRatio: 1, duration: 300 })", refs: ["apple-accessibility"], tags: "spring bounce easing" }),
  m("reduced", "Have a still version", "With less motion switched on, change at once or fade. Keep the information.", "It's a setting for people who get dizzy.", "s code", { rn: "Reanimated: useReducedMotion, or ReduceMotion.System, which is the default. Animated: AccessibilityInfo.isReduceMotionEnabled().", refs: ["reanimated-accessibility", "apple-accessibility"], rules: ["endless-motion"], tags: "reduce motion setting" }),
  m("no-loops", "Nothing moves forever", "Stop after one round, unless it shows that something is loading. Stop everything in the background.", "It costs battery and pulls the eye away from reading.", "s code", { refs: ["wcag-22"], rules: ["endless-motion"], tags: "loop infinite background battery" }),
];

export type Purpose = "feedback" | "navigation" | "state" | "progress" | "success" | "error" | "attention" | "continuity" | "decoration" | "celebration";
type Tool = "none" | "system" | "Animated" | "Reanimated" | "layout animation" | "gesture" | "SVG" | "Lottie";
export const PURPOSES: Record<Purpose, { name: string; job: string; ms: [number, number]; tool: Tool; how: string; still: string; budget: "every time" | "often" | "now and then" | "rarely" }> = {
  feedback: { name: "Feedback", job: "Shows that a tap landed.", ms: [80, 150], tool: "none", how: "The pressed style of Pressable, and android_ripple. No library is needed.", still: "The same. A colour change isn't movement.", budget: "every time" },
  navigation: { name: "Navigation", job: "Shows that people went deeper or came back.", ms: [250, 400], tool: "system", how: "The native stack and native sheets. Don't write your own.", still: "The system fades instead.", budget: "every time" },
  state: { name: "Change of state", job: "Shows what turned into what, such as a row moving to Done.", ms: [150, 250], tool: "layout animation", how: "Reanimated's layout prop if the project has Reanimated. Otherwise LayoutAnimation, or a short fade with Animated.", still: "Change it at once.", budget: "often" },
  progress: { name: "Progress", job: "Shows how far something is.", ms: [200, 400], tool: "Animated", how: "Animate scaleX or a rotation, not the width. Move only when the real value changes.", still: "Jump to the new value.", budget: "often" },
  success: { name: "Success", job: "Confirms that something was finished.", ms: [200, 450], tool: "Animated", how: "A tick that draws once, with words. SVG if the drawing matters.", still: "Show the finished tick.", budget: "now and then" },
  error: { name: "Error", job: "Points to what needs fixing.", ms: [100, 200], tool: "none", how: "Show the message and a border. Skip the shake.", still: "The same.", budget: "now and then" },
  attention: { name: "Attention", job: "Points at one new thing.", ms: [200, 400], tool: "Animated", how: "One pulse, once. Then never again for that person.", still: "A dot or the word New.", budget: "rarely" },
  continuity: { name: "Continuity", job: "Keeps an object in sight while the screen changes.", ms: [250, 400], tool: "Reanimated", how: "A shared element, only if the same picture or card is on both screens. Check the version of Reanimated first.", still: "Fade between the screens.", budget: "often" },
  decoration: { name: "Decoration", job: "Sets a mood.", ms: [0, 1200], tool: "SVG", how: "Once, on a screen people visit rarely. Usually a still picture does it better.", still: "The still picture.", budget: "rarely" },
  celebration: { name: "Celebration", job: "Marks something that took real effort.", ms: [600, 1500], tool: "SVG", how: "A drawing that grows or opens once. Lottie only if a designer made the file. People can turn it off.", still: "The finished drawing, with the same words.", budget: "rarely" },
};
export const MOTION_TOOLS: { tool: Tool; use: string; not: string }[] = [
  { tool: "none", use: "Pressed styles, ripples and changes of colour.", not: "" },
  { tool: "system", use: "Screens, sheets, alerts and pull to refresh.", not: "Anything the platform already does well." },
  { tool: "Animated", use: "Fades, small moves and progress. It's part of React Native. Use useNativeDriver: true for opacity and transform.", not: "Width, height and colours at 60 frames a second." },
  { tool: "Reanimated", use: "Movement that follows a finger, and rows that move in a list.", not: "One fade. Don't add it for that." },
  { tool: "layout animation", use: "Items that arrive, leave or change place.", not: "Every row of a long list at once." },
  { tool: "gesture", use: "Drag, swipe and pinch, with react-native-gesture-handler.", not: "Actions with no other way in." },
  { tool: "SVG", use: "Drawings that grow or fill, with react-native-svg.", not: "Hundreds of paths that move at once." },
  { tool: "Lottie", use: "A finished illustration from a designer.", not: "Spinners, ticks and anything you can draw with two views." },
];
const HINTS: [RegExp, Purpose][] = [[/confetti|celebrat|milestone|finish.*(book|course|program)|streak/i, "celebration"], [/success|complete|finish|done|saved|paid|tick|check/i, "success"], [/error|invalid|fail|wrong|shake/i, "error"], [/progress|timer|ring|bar|loading|upload|download/i, "progress"], [/shared element|hero|continu|expand.*card|card.*detail/i, "continuity"], [/navigat|screen|push|sheet|modal|tab/i, "navigation"], [/tap|press|button|toggle|like/i, "feedback"], [/reorder|move|collapse|expand|filter|add|remove|list/i, "state"], [/new|notice|badge|highlight|tip|attention/i, "attention"], [/background|float|ambient|particle|blob|decorat|parallax|sparkle/i, "decoration"]];

export type MobileMotionInput = { request: string; appType?: string; frequency?: string; performanceBudget?: "low" | "medium" | "high"; audience?: string; dependencies?: string[]; alreadyMoving?: string[] };
export function recommendMobileMotion({ request, appType = "", frequency = "", performanceBudget = "medium", audience = "", dependencies = [], alreadyMoving = [] }: MobileMotionInput) {
  if (!request.trim()) throw new Error("Say what should move, or what happens on the screen.");
  const purpose = HINTS.find(([t]) => t.test(request))?.[1] ?? "state", p = PURPOSES[purpose];
  const serious = /bank|financ|health|medic|legal|insur|tax/i.test(`${appType} ${request}`), often = /many|day|often|every/i.test(frequency), sensitive = /child|older|elder|anxi|dizz|migraine|vestibular|epilep|adhd|autis/i.test(audience);
  const no = (purpose === "decoration" && (serious || often || performanceBudget === "low" || sensitive)) || (purpose === "celebration" && (serious || often));
  const has = (name: string) => dependencies.some((d) => d.includes(name));
  const tool: Tool = no ? "none" : p.tool === "Reanimated" && !has("reanimated") && dependencies.length ? "Animated" : p.tool === "layout animation" && has("reanimated") ? "Reanimated" : p.tool;
  return {
    verdict: no ? "leave it out" : p.budget === "rarely" ? "once, if people want it" : "yes, and short",
    purpose: p.name, job: p.job,
    why: no ? `${purpose === "celebration" ? "This happens too often, or it's too serious, to celebrate." : "It doesn't tell people anything here, and they would see it again and again."} Words are enough.` : p.job,
    ...(no ? { instead: purpose === "celebration" ? PURPOSES.success.how : "A still picture, or nothing." } : { use: tool, how: p.how, durationMs: { from: p.ms[0], to: often ? Math.min(p.ms[1], 200) : p.ms[1], note: "A place to start, and a convention. Judge it on a device." } }),
    reducedMotion: p.still,
    dependencies: !no && ["Reanimated", "gesture", "SVG", "Lottie"].includes(tool) ? `Use ${tool} only if the project already has it, or ask before you add it.` : "Nothing new to install.",
    rules: ["A tap during the animation always works.", "Nothing is said by movement alone.", "Stop it when the app goes to the background.", ...(alreadyMoving.length ? [`This screen already has ${alreadyMoving.join(", ")}. Keep one.`] : [])],
    checkOnADevice: ["Try it on an older Android phone, in a release build.", "Turn on Reduce Motion on iOS and Remove animations on Android."],
    notForNative: "BlueKit Motion pieces are for the web. They use CSS, the DOM or WebGL, so none of them works in React Native.",
  };
}
