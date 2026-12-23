"use client";

// Shared by BlueKit's blocks. It needs only React.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import "./block-kit.css";

/** Options every block has. Leave a colour out, and it's worked out from the background. */
export type BlockProps = {
  className?: string;
  style?: CSSProperties;
  /** "auto" follows the color-scheme of the page around it. */
  theme?: "auto" | "light" | "dark";
  /** The colour of main buttons and of whatever is chosen. */
  primary?: string;
  /** The colour of links and small highlights. */
  accent?: string;
  /** The background. Text and lines adjust to it. */
  paper?: string;
  /** The colour of the text. */
  ink?: string;
  /** How round fields and buttons are, in pixels. */
  corners?: number;
  /** How much space is between things. */
  density?: "compact" | "regular" | "roomy";
  /** A shadow around the whole block, for when it floats above something. */
  shadow?: "none" | "soft" | "strong";
  /** "none" stops all movement. "user" follows the person's own setting. */
  motion?: "user" | "none";
};

const GAPS = { compact: 0.75, regular: undefined, roomy: 1.3 };
/** The class, attributes and variables of a block's outer element. */
export function block(id: string, { className = "", style, theme = "auto", primary, accent, paper, ink, corners, density = "regular", shadow = "none", motion = "user" }: BlockProps) {
  const vars = { "--block-primary": primary, "--block-accent": accent, "--block-paper": paper, "--block-ink": ink, "--block-corners": corners === undefined ? undefined : `${corners}px`, "--block-gap": GAPS[density], colorScheme: theme === "auto" ? undefined : theme };
  return { className: `bk-block bk-${id} ${className}`.trim(), "data-shadow": shadow === "none" ? undefined : shadow, "data-still": motion === "none" || undefined, style: { ...vars, ...style } as CSSProperties };
}

/** What your own code can answer after a form is sent. Return nothing if it worked. */
export type Reply<Field extends string = string> = void | { /** Shown above the form. */ error?: string; /** Shown under the fields they belong to. */ fields?: Partial<Record<Field, string>> };
export type Send<Values, Field extends string = string> = (values: Values) => Reply<Field> | Promise<Reply<Field>>;

/** Follows one form: idle, sending, then sent, or back to idle with a reason. */
export function useSend<Values, Field extends string = string>(send: Send<Values, Field>, sorry = "Something went wrong, and nothing was sent. Please try again.") {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle"), [error, setError] = useState(""), [fields, setFields] = useState<Partial<Record<Field, string>>>({});
  const alive = useRef(true), busy = useRef(false);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  async function run(values: Values) {
    if (busy.current) return false;
    busy.current = true;
    setError(""); setFields({}); setState("sending");
    let reply: Reply<Field>;
    try { reply = await send(values); } catch { reply = { error: sorry }; }
    busy.current = false;
    if (!alive.current) return false;
    const failed = Boolean(reply && (reply.error || Object.keys(reply.fields ?? {}).length));
    if (reply && failed) { setError(reply.error ?? ""); setFields(reply.fields ?? {}); }
    setState(failed ? "idle" : "sent");
    return !failed;
  }
  const reset = useCallback(() => { setState("idle"); setError(""); setFields({}); }, []);
  /** Clears one message as soon as someone starts to fix it. */
  const fixed = useCallback((field: Field) => setFields((all) => { if (!all[field]) return all; const { [field]: _, ...rest } = all; return rest as typeof all; }), []);
  return { state, error, fields, setFields, run, reset, fixed };
}
/** Moves to the first field that needs attention. */
export function useFirstWrong(form: RefObject<HTMLElement | null>, fields: object) {
  useEffect(() => { if (Object.values(fields).some(Boolean)) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); }, [form, fields]);
}
export const isEmail = (text: string) => /^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(text.trim());

/** Money is kept in the smallest unit, such as cents, so sums are always exact. */
export function money(amount: number, currency = "USD", locale = "en-US", /** Shows .00 as well, so that a column of prices lines up. */ cents = false) {
  const format = new Intl.NumberFormat(locale, { style: "currency", currency }), digits = format.resolvedOptions().maximumFractionDigits ?? 2;
  return new Intl.NumberFormat(locale, { style: "currency", currency, ...(!cents && amount % 10 ** digits === 0 ? { minimumFractionDigits: 0 } : {}) }).format(amount / 10 ** digits);
}

/** One of BlueKit's line icons, or your own. It's decoration, so give its button a name. */
export function Icon({ d, size = 18, children }: { d?: string; size?: number; children?: ReactNode }) {
  return <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{d ? <path d={d} /> : children}</svg>;
}
/** Heard by screen readers, and not shown. */
export const unseen: CSSProperties = { position: "absolute", width: 1, height: 1, margin: -1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" };
