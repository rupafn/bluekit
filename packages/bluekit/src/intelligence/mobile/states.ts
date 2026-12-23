import { g } from "./guides.ts";
const e = g("emotion");

/** Everything a screen can be, besides full of perfect data. */
export const STATES = {
  initial: ["Before anything has happened", "Show the layout and what to do first."],
  "first-time": ["First visit", "Say what this is for in one sentence, and offer one way to start. Use a real example only if it's marked as one."],
  returning: ["Coming back", "Pick up where they left off. Don't mention the gap."],
  empty: ["Nothing here yet", "Say what will be here, and how to add the first one. Finished and empty are different, so say which it is."],
  partial: ["Some of the data", "Show what you have, and leave out what you don't. Never fill the gap with a made-up value."],
  loading: ["Loading for the first time", "Keep the layout, and show grey shapes only if it takes longer than about a second."],
  refreshing: ["Loading again", "Keep the old content in view, and say that it's updating."],
  success: ["It worked", "Say what was done, next to where it happened."],
  error: ["It didn't work", "Say what went wrong and what to do. Keep what people typed."],
  offline: ["No connection", "Show what was saved, say how old it is, and queue changes if you can."],
  slow: ["A slow connection", "After a few seconds, say that it's taking longer, and let people cancel."],
  denied: ["Permission refused", "Say what doesn't work without it, keep the rest working, and link to Settings."],
  expired: ["Signed out", "Ask them to sign in again, then return to the same screen with their work."],
  disabled: ["Not available yet", "Say what has to happen first."],
  interrupted: ["Left halfway", "Offer to go on from the same point, or to start over."],
  background: ["Away and back", "Work out timers from the clock. Refresh quietly if the data is old."],
  long: ["Very long text", "Let it wrap. Try a name of 40 letters."],
  many: ["Thousands of items", "Load in pages, and offer search."],
  "no-image": ["A picture is missing", "Keep its space. Use initials or a plain colour."],
  "small-screen": ["The smallest phone", "The main action is still visible."],
  "large-text": ["The largest text", "Rows grow, buttons stack, and the screen scrolls."],
} as const satisfies Record<string, readonly [string, string]>;
export type StateId = keyof typeof STATES;
/** These matter on every screen, so they're always added. */
export const ALWAYS_STATES: StateId[] = ["loading", "error", "offline", "long", "small-screen", "large-text"];

export const emotion = [
  e("encourage-plainly", "Encourage with facts", "Say what someone did: “Three sessions this week”. Leave out superstar and amazing.", "Praise for nothing sounds false, and it wears off.", "h people", { rules: ["stock-phrases"], tags: "praise encouragement tone copy" }),
  e("welcome-back", "Coming back is enough", "After a gap, offer a small next step. Don't count the days.", "In one study, missing a day didn't noticeably change how a habit formed.", "r people", { refs: ["lally-2010"], rules: ["pressure-words"], tags: "return inactive streak guilt habit" }),
  e("fresh-start", "Offer a fresh start", "A new week or month is a good moment to ask if a plan still fits.", "People took up goals more often after such days in three sets of data. It wasn't tested in an app.", "r people", { refs: ["dai-2014"], tags: "week month restart plan" }),
  e("honest-progress", "Progress that's true", "Show what was really done. Don't start a bar at 20%, and don't slow it down for drama.", "It's a promise about where people stand.", "h code", { refs: ["kivetz-2006"], rules: ["invented-proof"], tags: "progress bar misleading honest" }),
  e("flexible-goals", "Done can be smaller", "Let people do part of a goal, move it or drop it, without a penalty.", "Life changes, and a plan that can't bend gets left.", "h people", { tags: "goal flexible skip reschedule autonomy" }),
  e("optional-joy", "Celebration can be turned off", "Celebrate things that took effort, once, and let people switch it off.", "What's fun for one person is noise for another.", "p people", { tags: "celebration confetti optional" }),
  e("useful-reminders", "Reminders people asked for", "Let people choose the time and the days. Say what it's about, and let them stop it from the notification.", "A reminder that nags gets all of them turned off.", "h people", { rules: ["pressure-words"], tags: "reminder notification schedule" }),
  e("fewer-decisions", "Decide less", "Suggest one next step, and keep the rest a tap away. Say why you suggest it.", "Choosing takes effort, and it's often why people stop.", "h people", { tags: "decision fatigue suggest next" }),
  e("plain-words", "Words that don't judge", "“Not done yet” instead of “failed” or “missed”. “Move to tomorrow” instead of “overdue”.", "People read an app's words as being about them.", "h people", { rules: ["pressure-words"], tags: "language judgement overdue missed" }),
];
/** Patterns that work against people. `evidence` says how sure we are that each is a problem. */
export const HARMFUL: { id: string; name: string; looksLike: string; why: string; instead: string; evidence: "research" | "heuristic" | "convention"; refs: string[] }[] = [
  { id: "shame", name: "Shaming", looksLike: "“You've let your plant die.” “Don't you care about your goals?”", why: "It ties opening the app to feeling bad.", instead: "Say what they can do now.", evidence: "heuristic", refs: [] },
  { id: "false-urgency", name: "False urgency", looksLike: "A countdown that starts again when you reopen the app.", why: "It was one of the patterns found on shopping sites, and it's untrue.", instead: "Show a real end date, or none.", evidence: "research", refs: ["mathur-2019"] },
  { id: "streak-pressure", name: "Streak pressure", looksLike: "A streak people can lose, or pay to repair.", why: "It makes people protect a number instead of doing the thing. We haven't checked a study on this.", instead: "Count the total, or days in the last month. Make streaks a choice.", evidence: "heuristic", refs: ["lally-2010"] },
  { id: "fake-scarcity", name: "False scarcity", looksLike: "“Only 2 left” when it isn't true.", why: "It's untrue, and it was found on many shopping sites.", instead: "Show stock only from real data.", evidence: "research", refs: ["mathur-2019"] },
  { id: "punishment", name: "Punishing a break", looksLike: "Points, levels or plants lost after a day away.", why: "The gap already happened. Taking more away gives a reason to stay away.", instead: "Keep everything they've earned.", evidence: "heuristic", refs: [] },
  { id: "competition", name: "Competition nobody asked for", looksLike: "A leaderboard for journaling or prayer.", why: "It changes why people do it.", instead: "Make it a choice, among friends.", evidence: "heuristic", refs: [] },
  { id: "forced-engagement", name: "Forced engagement", looksLike: "Daily pop-ups, or a review request before the first task.", why: "It serves the app, not the person.", instead: "Ask after something went well, once.", evidence: "heuristic", refs: [] },
  { id: "false-progress", name: "False progress", looksLike: "A bar that's already a third full, or “90% done” after one step.", why: "A study found that a head start makes people hurry. Using that to mislead people is still misleading.", instead: "Start at nothing, or say what the first part was for.", evidence: "research", refs: ["kivetz-2006"] },
  { id: "hard-to-cancel", name: "Easy in, hard out", looksLike: "One tap to subscribe, and an email to cancel.", why: "It's a known dark pattern, and it's against the law in some places.", instead: "Cancel in the same place, in as few steps.", evidence: "research", refs: ["mathur-2019"] },
];
