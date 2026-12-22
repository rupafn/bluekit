export type KindId = "button" | "action-button" | "alert";
export type Prop = [name: string, type: string, what: string];

export type Kind = {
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
  /** Shown on the page, and sent to agents with the component. */
  ai: string[];
  related: [KindId, string][];
};

/** The words on each component page. Keep every line short. */
export const kinds: Record<KindId, Kind> = {
  button: {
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
    related: [["action-button", "Shows progress, or asks before it acts."], ["alert", "Tells people what happened."]],
  },
  "action-button": {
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
    related: [["button", "For things that finish straight away."], ["alert", "For results that need more words."]],
  },
  alert: {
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
    related: [["action-button", "Shows a result inside the button."], ["button", "For the action next to an alert."]],
  },
};
