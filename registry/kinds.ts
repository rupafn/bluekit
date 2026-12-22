import { general, type Facts, type GeneralId, type GroupId } from "./general";

/** These come in several styles, and the panel can swap them in a running app. */
export type SwapId = "button" | "action-button" | "alert" | "input";
export type KindId = SwapId | GeneralId;
export type Prop = [name: string, type: string, what: string];

export type Kind = {
  group: GroupId;
  /** The folder in registry/components that holds these. */
  folder: string;
  title: string;
  one: string;
  about: string;
  when: string[];
  whenNot: string[];
  props: Prop[];
  keyboard: [keys: string, what: string][];
  access: string[];
  motion: string[];
  responsive: string[];
  performance: string[];
  /** Short instructions, sent to agents with the component. */
  ai: string[];
  /** The same thing written for people, shown on the page. ask is an example request. */
  agent: { notes: [title: string, text: string][]; ask: string };
  related: [KindId, string][];
};

/** The words on each component page. Keep every line short. */
export const swapKinds: Record<SwapId, Kind> = {
  button: {
    group: "actions",
    folder: "buttons",
    title: "Button", one: "button",
    about: "For moving around or doing something that finishes straight away.",
    when: ["Submitting a form or opening something.", "One filled button for the main thing on a screen.", "Outline, Soft or Bare for everything else."],
    whenNot: ["The task takes time or can't be undone. Use an action button.", "It goes to another page inside a sentence. Use a link."],
    props: [
      ["children", "ReactNode", "The words on the button."],
      ["type", `"button" | "submit"`, `Starts as "button", so it never sends a form by accident.`],
      ["disabled", "boolean", "Turns the button off."],
      ["...props", "button attributes", "Anything else you'd put on a normal button."],
    ],
    keyboard: [["Tab", "Moves to the button."], ["Enter or Space", "Presses it."]],
    access: ["It's a real button element, so screen readers know what it is.", "The focus ring only shows for keyboard use."],
    motion: ["Roll and Fill move when you point at them. Key moves when you press it.", "Movement stops for people who ask for less motion."],
    responsive: ["The text stays on one line, so keep it short.", "Buttons are about 38px tall. For phones, set padding to 12px 16px to reach 44px."],
    performance: ["No JavaScript of its own, so it works in Server Components.", "Needs only React and one small CSS file."],
    ai: [
      "Keep the original onClick, type, disabled, aria and form attributes.",
      "If the original is a link, keep the <a> or <Link>, give it this class and put its words in <span data-label>.",
    ],
    agent: {
      notes: [
        ["Your button keeps working", "Only the look changes. Whatever happened when someone clicked your old button still happens with the new one."],
        ["Forms still submit", "If your button sends a form, your agent keeps that setting, so the form works as before."],
        ["Links stay links", "If your button is really a link to another page, your agent keeps it as a link and gives it the button's look. People can still open it in a new tab."],
      ],
      ask: "Replace the Continue button on the checkout page with the BlueKit Solid button. Keep what it does the same.",
    },
    related: [["action-button", "Shows progress, or asks before it acts."], ["alert", "Tells people what happened."]],
  },
  "action-button": {
    group: "actions",
    folder: "action_buttons",
    title: "Action button", one: "action button",
    about: "For things that take time or can't be undone. The button itself says what's happening.",
    when: ["Status: saving or sending.", "Hold: deleting for good.", "Confirm: cancelling or removing.", "Copy: links and codes."],
    whenNot: ["It finishes straight away. Use a button.", "People need to read details before they agree. Use a dialog."],
    props: [
      ["onAction", "() => void | Promise", "What to do. Status waits for it to finish. Copy doesn't use it."],
      ["workingText, doneText, failedText", "string", "Status: the words for each step."],
      ["holdMs", "number", "Hold: how long to press. Starts at 1200."],
      ["confirmText", "string", "Confirm: the words on the second click."],
      ["text", "string", "Copy: what goes on the clipboard."],
    ],
    keyboard: [["Tab", "Moves to the button."], ["Enter or Space", "Presses it. For Hold, keep the key down."], ["Escape", "Takes Confirm back to the start."]],
    access: ["Screen readers read out each change of words.", "Hold asks twice when a device can only click."],
    motion: ["Status slides its words. Hold fills while you press.", "For less motion, words and fills change at once. The spinner keeps turning."],
    responsive: ["Status and Confirm keep their width when the words change.", "Hold works with touch."],
    performance: ["Runs in the browser, so it's a client component.", "Needs only React and one small CSS file."],
    ai: [
      "Move the original onClick into onAction.",
      "For StatusAction, return the promise so the button can wait for it.",
      "Remove any loading state it replaces.",
    ],
    agent: {
      notes: [
        ["Your code moves into the new button", "The work your old button did, such as saving to a database, is handed to the new one. The new button runs it at the right moment."],
        ["It waits for the real result", "With the Status style, your agent connects the button to your save or send code. It only says “Saved” once that has finished, and says “Try again” if it fails."],
        ["Old loading messages are removed", "If you already had a spinner or a “Loading…” message for this button, your agent takes it out so people don't see two."],
      ],
      ask: "Replace the Save button on the profile page with the BlueKit Status button. Show “Saved” only after the save has really finished.",
    },
    related: [["button", "For things that finish straight away."], ["alert", "For results that need more words."]],
  },
  alert: {
    group: "display",
    folder: "alerts",
    title: "Alert", one: "alert",
    about: "For telling people something they need to know. Say what happened, then what to do about it.",
    when: ["Note or Outline: news about part of a page.", "Banner: news about the whole site.", "Toast: a quick result, such as “Saved”."],
    whenNot: ["One form field is wrong. Put the message next to it.", "People must choose before they go on. Use a dialog."],
    props: [
      ["title", "ReactNode", "What happened."],
      ["children", "ReactNode", "What to do about it."],
      ["tone", `"info" | "success" | "warning" | "error"`, `Starts as "info".`],
      ["action", "ReactNode", "A link or button after the text."],
      ["onDismiss", "() => void", "Shows a close button."],
      ["duration", "number", "Toast: closes after this many milliseconds."],
    ],
    keyboard: [["Tab", "Moves to the close button."], ["Enter or Space", "Closes the alert."]],
    access: ["Warnings and errors are read out straight away. The others wait their turn.", "Each tone has its own icon, so meaning never depends on colour alone."],
    motion: ["Only Toast moves, with a line that shows the time left. It pauses while you point at it.", "For less motion, Toast has no timer and stays until it's closed."],
    responsive: ["Long text wraps onto more lines.", "Banner fills the width. Toast shrinks to fit small screens."],
    performance: ["The Toast timer is CSS, so it doesn't redraw your app.", "Needs only React and one small CSS file."],
    ai: [
      "Put the first line in title and the rest in children.",
      "Match tone to what the message means.",
      "Keep any close handler as onDismiss.",
    ],
    agent: {
      notes: [
        ["Your message is split in two", "The first line becomes the bold title and the rest goes under it, so people can understand it at a glance."],
        ["The colour matches the meaning", "Your agent reads the message and picks information, success, warning or error. Check this one yourself, because it's a judgement."],
        ["Closing it still works", "If people could close your old alert, the new one closes in the same way."],
      ],
      ask: "Replace the payment failed message with the BlueKit Note alert. Use the error tone, and tell people to check their card details.",
    },
    related: [["action-button", "Shows a result inside the button."], ["button", "For the action next to an alert."]],
  },
  input: {
    group: "forms",
    folder: "inputs",
    title: "Input field", one: "input field",
    about: "For collecting information, such as a name, email or address.",
    when: ["Short answers on one line.", "Basic or Floating: forms.", "Reveal or Line: search, or one field on its own.", "Prefix: web addresses, prices and units."],
    whenNot: ["There are only a few possible answers. Use radio buttons or a select.", "The answer runs over several lines. Use a textarea."],
    props: [
      ["label", "ReactNode", "What to type. Always needed."],
      ["hint", "ReactNode", "A short tip under the field."],
      ["error", "ReactNode", "What's wrong and how to fix it. Replaces the hint."],
      ["hideLabel", "boolean", "Hides the label from view. Screen readers still read it. Not for Floating."],
      ["icon", "ReactNode", "Reveal and Line: starts as a magnifying glass."],
      ["before, after", "ReactNode", "Prefix: fixed text on either side."],
      ["...props", "input attributes", "type, name, value, onChange, required and the rest."],
    ],
    keyboard: [["Tab", "Moves to the field."], ["Escape", "Clears a search field in some browsers."]],
    access: ["Every field has a real label.", "Errors are linked to the field and read out when they appear.", "Errors use words as well as colour."],
    motion: ["Floating moves its label. Reveal slides its icon in when clicked. Line opens when you point at it or click it.", "For less motion, these change at once."],
    responsive: ["Fields fill the space they're in.", "Text is 16px, so iPhones don't zoom in when you tap."],
    performance: ["No JavaScript of its own. The movement is all CSS.", "Needs only React and one small CSS file."],
    ai: [
      "Keep name, type, value, onChange, required, autoComplete and id on the input. They all pass through.",
      "Move the words from the original <label> into label, then remove that <label>.",
      "If there was no visible label, set hideLabel and use the aria-label or placeholder as the label.",
      "Pass the app's validation message as error.",
      "If the original stretched to fill its row, such as with flex: 1, put that on the component's className.",
    ],
    agent: {
      notes: [
        ["Your form keeps working", "The field keeps its name, its type and whatever happens when someone types, so your form still collects the same information."],
        ["The label isn't shown twice", "BlueKit fields come with their own label. Your agent moves your words into it and removes the old label."],
        ["Every field gets a name", "If your old field only had grey placeholder text, your agent adds a hidden label. People using a screen reader then know what to type."],
        ["Your error messages move in", "If you already check what people type, your messages appear under the field, next to the problem."],
      ],
      ask: "Replace the email field on the sign-up page with the BlueKit Floating input. Keep the checks I already have, and show errors under the field.",
    },
    related: [["button", "To send the form."], ["alert", "For problems with the whole form."]],
  },
};

export const groups: Record<GroupId, { title: string; ai: string; notes: [title: string, text: string][] }> = {
  actions: {
    title: "Actions",
    ai: "Keep what the original does when it's pressed, and any disabled state.",
    notes: [["Your buttons keep working", "What happened before when someone pressed the old buttons still happens with the new one."], ["Only what you asked for changes", "Other buttons on the page stay as they are."]],
  },
  forms: {
    title: "Forms",
    ai: "Keep the original name, value, required, checks and change handlers. Move the words of the original label into label, then remove that label. Pass the app's own error message as error if the component has one.",
    notes: [["Your form keeps working", "The field keeps its name and its checks, so your form still collects the same information."], ["The label isn't shown twice", "This component comes with its own label. Your agent moves your words into it and removes the old one."]],
  },
  display: {
    title: "Display",
    ai: "Fill it with the app's real data. Never invent content, numbers or names. Keep any loading and error states.",
    notes: [["It shows your real content", "Your agent connects it to the information your page already has, and doesn't make anything up."], ["The code runs where it should", "If your page loads its data on the server, it stays that way."]],
  },
  navigation: {
    title: "Navigation",
    ai: "Keep every original destination and the order. Mark the current page from the router, not by hand.",
    notes: [["Everything stays reachable", "Your agent keeps the same pages and content, in the same order."], ["The current place is marked", "It uses your app's own address or state to know what to highlight."]],
  },
  overlays: {
    title: "Overlays",
    ai: "Open it from the element that opens the original. Remove the old overlay and any code that locked scrolling or trapped focus for it.",
    notes: [["It opens from the same place", "The button or link you already have opens the new one."], ["The old one is removed", "Your agent takes out the previous version, so you don't end up with two."]],
  },
};

const toKind = (f: Facts): Kind => ({
  group: f.group, folder: f.group, title: f.title, one: f.title.toLowerCase(), about: f.about,
  when: f.when, whenNot: f.whenNot,
  props: [...f.props, ...(f.props.some(([name]) => name === "...props") ? [] : [["className", "string", "Adds your own class."] as Prop])],
  keyboard: f.keys ?? [], access: f.access, motion: f.motion ?? [],
  responsive: f.small ?? ["Fills the space you put it in."],
  performance: [f.client ? "Runs in the browser, so it's a client component." : "No JavaScript of its own, so it works in Server Components.", "Needs only React and one small CSS file."],
  ai: [groups[f.group].ai, ...(f.ai ?? [])],
  agent: { notes: groups[f.group].notes, ask: f.ask },
  related: f.related.map((other) => [other as KindId, (swapKinds[other as SwapId] ?? general[other as GeneralId]).about]),
});
export const kinds = {
  ...swapKinds,
  ...Object.fromEntries(Object.entries(general).map(([id, facts]) => [id, toKind(facts)])),
} as Record<KindId, Kind>;

export const isSwap = (id: KindId): id is SwapId => id in swapKinds;
export const kindsIn = (group: GroupId) => (Object.keys(kinds) as KindId[]).filter((id) => kinds[id].group === group);
/** Every component by name, from A to Z. */
export const kindsByName = (Object.keys(kinds) as KindId[]).sort((a, b) => kinds[a].title.localeCompare(kinds[b].title, "en"));
export const groupIds = Object.keys(groups) as GroupId[];
