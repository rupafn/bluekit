export type KindId = "button" | "action-button" | "alert";
export type Prop = [name: string, type: string, what: string];

/** The words on each component page. */
export const kinds: Record<KindId, { title: string; one: string; about: string; props: Prop[]; access: string[]; advice: string }> = {
  button: {
    title: "Button", one: "button",
    about: "For moving around or doing something that finishes straight away. Use one filled button on a screen, and quieter ones for the rest.",
    props: [
      ["children", "ReactNode", "The words on the button."],
      ["type", `"button" | "submit"`, `Starts as "button", so it never sends a form by accident.`],
      ["disabled", "boolean", "Turns the button off."],
      ["...props", "button attributes", "Anything else you'd put on a normal button."],
    ],
    access: ["It's a real button element, so Enter and Space work.", "The focus ring only shows for keyboard use.", "Movement stops for people who ask for less motion."],
    advice: "Keep the original onClick, type, disabled, aria and form attributes. If the original is a link, keep the <a> or <Link>, give it this class and put its words in <span data-label>.",
  },
  "action-button": {
    title: "Action button", one: "action button",
    about: "For things that take time or can't be undone. The button tells people what's happening, so you don't need a separate message.",
    props: [
      ["onAction", "() => void | Promise", "What to do. Status waits for it to finish. Copy doesn't use it."],
      ["workingText, doneText, failedText", "string", "Status: the words for each step."],
      ["holdMs", "number", "Hold: how long to press. Starts at 1200."],
      ["confirmText", "string", "Confirm: the words on the second click."],
      ["text", "string", "Copy: what goes on the clipboard."],
    ],
    access: ["Changes are read out by screen readers.", "Hold works with a held key, and asks twice when a device can only click.", "Confirm goes back when you press Escape or move away.", "The width stays the same, so nothing jumps."],
    advice: "Move the original onClick into onAction. For StatusAction, return the promise so the button can wait for it, and remove any loading state it replaces.",
  },
  alert: {
    title: "Alert", one: "alert",
    about: "For telling people something they need to know. Say what happened, then what to do about it.",
    props: [
      ["title", "ReactNode", "What happened."],
      ["children", "ReactNode", "What to do about it."],
      ["tone", `"info" | "success" | "warning" | "error"`, `Starts as "info".`],
      ["action", "ReactNode", "A link or button after the text."],
      ["onDismiss", "() => void", "Shows a close button."],
      ["duration", "number", "Toast: closes after this many milliseconds."],
    ],
    access: ["Warnings and errors are read out straight away. The others wait their turn.", "Each tone has its own icon, so meaning never depends on colour alone.", "Toast timers pause while someone points at it or tabs into it, and never run for people who ask for less motion."],
    advice: "Put the first line in title and the rest in children. Match tone to what the message means, and keep any close handler as onDismiss.",
  },
};
