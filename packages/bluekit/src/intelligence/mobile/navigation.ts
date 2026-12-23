import { g } from "./guides.ts";
const n = g("navigation");
export const navigation = [
  n("tab-count", "Three to five tabs", "Use a tab bar for three to five sections that people move between often. With two, use a switch at the top or one screen with a link.", "Google says three to five. Apple says fewer is easier, and warns about tabs hidden under More.", "c code", { refs: ["apple-tab-bars", "android-navigation"], rules: ["many-tabs"], tags: "bottom tab bar sections destinations" }),
  n("tab-names", "Name tabs with nouns people use", "One word that says what's inside, such as Goals or Orders. Show it under the icon.", "“Explore”, “Hub” and “Discover” could hold anything.", "c code", { refs: ["apple-tab-bars"], rules: ["tab-labels"], tags: "label icon ambiguous" }),
  n("tabs-not-actions", "Tabs go places. Buttons do things", "Keep actions such as Add out of the tab bar on iOS. Use the header or a button on the screen.", "People expect to come back to a tab as they left it.", "c code", { refs: ["apple-tab-bars"], on: ["ios"], tags: "add create action fab" }),
  n("stack", "Go deeper with a stack", "Push a new screen for more detail. The title says where people are, and back returns to the same place in the list.", "It's the pattern people know best, and back works by itself.", "c device", { rn: "Use the native stack of Expo Router or React Navigation. Its transitions run on the main thread.", refs: ["rn-performance"], tags: "push detail header title" }),
  n("native-header", "Keep the native header", "Use the system's title and back button. Change its colours and font before you replace it.", "It handles safe areas, large text, the gesture and the screen reader.", "c code", { tags: "title back large" }),
  n("drawer", "A drawer is for the overflow", "Use a drawer for many sections of similar weight, or on large screens. Don't hide the main sections in it.", "It's one more tap, the button is far from the thumb, and nobody sees what's inside.", "c code", { refs: ["android-navigation"], tags: "hamburger menu side" }),
  n("top-tabs", "Top tabs are for views of one thing", "Use them under a title for related lists, such as Upcoming and Past. Say if they can be swiped.", "Two rows of tabs for different things make people lose their place.", "c code", { refs: ["android-navigation"], tags: "tabs swipe secondary" }),
  n("segmented", "A segmented control changes the view", "Use it for two to four short options that change what's below, such as Week and Month.", "All options stay visible, and one tap is enough.", "c code", { tags: "segmented filter toggle view" }),
  n("sheets", "A sheet is for one short task", "Use a sheet to choose or add something without losing the screen behind it. Show one at a time, with a visible way to close it.", "Closing a sheet should lead back to the screen people came from.", "c code", { refs: ["apple-sheets"], rules: ["stacked-modals", "modal-close"], tags: "bottom sheet detent modal" }),
  n("full-modal", "A full-screen modal is for work that needs focus", "Writing, checkout and scanning. Put Cancel on one side and the finishing action on the other.", "It says that this has a beginning and an end.", "c code", { tags: "modal compose create" }),
  n("dialogs", "A dialog is for a decision", "Use the system's alert for something that can't be undone. Name the buttons after what they do.", "“Delete goal” can be understood without reading the question. “OK” can't.", "h code", { rn: "Alert.alert, with a cancel and a destructive button.", refs: ["nng-heuristics"], tags: "alert confirm destructive" }),
  n("fab", "A floating button needs a reason", "Use one only if the screen has a single action that matters more than the rest, such as Write in a mail app.", "It covers content, and it says that this is what the screen is for.", "c device", { refs: ["android-navigation"], on: ["android"], avoid: "A floating plus on every screen.", tags: "floating action primary" }),
  n("depth", "Three levels at most to the main things", "If people need more than three steps for something they do every week, bring it up a level.", "The number is a rule of thumb. What counts is how often they go there.", "h people", { tags: "nested buried deep levels" }),
  n("links", "Every screen has an address", "Let links and notifications open the right screen, with a sensible way back.", "A notification that opens the home screen makes people search for what it was about.", "h device", { rn: "Expo Router gives each screen a path. In React Navigation, set up linking.", tags: "deep link notification url" }),
  n("android-back", "Back closes the top layer first", "Back closes a keyboard, then a sheet, then the screen. On the first tab it leaves the app.", "It's how Android works everywhere else.", "c device", { refs: ["android-back"], on: ["android"], rules: ["modal-close"], tags: "hardware system predictive" }),
  n("ios-back", "Leave the left edge alone", "Swiping from the left edge goes back. Don't put a drawer or a swipe action there.", "People do it without looking.", "c device", { on: ["ios"], tags: "swipe gesture interactive edge" }),
  n("restore", "Come back to the same place", "Keep the tab, the scroll position and the open item when people switch away for a while.", "Phones close apps in the background, and people don't know it.", "h device", { rn: "Save the few things that matter. Saving the whole navigation state can bring back screens that no longer make sense.", tags: "state persistence restoration background" }),
  n("unsaved", "Protect work that isn't saved", "Save it as a draft. If you can't, ask before leaving.", "A back gesture is easy to make by accident.", "h device", { refs: ["nng-heuristics"], tags: "discard changes draft leave" }),
];

export type NavigationInput = { destinations?: string[]; appType?: string; frequentSwitching?: boolean; hasDetail?: boolean; tablet?: boolean };
const VAGUE = /^(explore|discover|hub|more|stuff|activity|feed|dashboard|overview|insights|you|for you|general|misc|other)$/i;
/** Chooses a pattern from what the app really contains. */
export function recommendNavigation({ destinations = [], frequentSwitching = true, hasDetail = true, tablet }: NavigationInput) {
  const n = destinations.length;
  const pattern = !n ? "unknown" : n === 1 ? "stack" : n === 2 ? "stack-with-switch" : n <= 5 && frequentSwitching ? "tabs" : n <= 5 ? "home-with-links" : "tabs-and-list";
  const SAY: Record<string, [string, string]> = {
    unknown: ["List the places first", "Write down what people come back to and how often. Three to five of those become tabs. The rest belongs inside them."],
    stack: ["One stack", "There's one main place, so tabs would only take room. Push screens from it, and put settings in the header."],
    "stack-with-switch": ["One stack with a switch at the top", "Two places are too few for a tab bar. Use a segmented control, or make one of them the home screen."],
    tabs: [`${n} tabs`, "People move between these often, so they stay visible. Each tab keeps its own stack."],
    "home-with-links": ["One home screen with links", "People don't switch between these often, so a home screen that leads to each one is calmer than a tab bar."],
    "tabs-and-list": ["Four tabs, and a list for the rest", `${n} places don't fit in a tab bar. Keep the four people use most, and group the rest on one of them, such as Account.`],
  };
  return {
    pattern, name: SAY[pattern][0], why: SAY[pattern][1],
    inside: hasDetail ? "Open details with a native stack, so back and its gesture work by themselves." : null,
    tablet: tablet ? "On a tablet, show a rail or a sidebar at the side, and the list next to its detail." : null,
    names: destinations.filter((d) => VAGUE.test(d.trim())).map((d) => ({ label: d, problem: "It could hold anything. Name what's really inside." })),
    keep: "If the app already has a navigation library and a structure that works, keep both. Change names and order before you change the pattern.",
    platforms: { ios: "The tab bar stays visible, except under a modal. Actions go in the header.", android: "Use the same tabs. Back closes the top layer first, and leaves the app from the first tab." },
  };
}
