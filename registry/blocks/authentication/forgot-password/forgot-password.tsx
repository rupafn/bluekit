"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { NoteAlert } from "../../../components/alerts/note-alert/note-alert";
import { OutlineButton } from "../../../components/buttons/outline-button/outline-button";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { block, isEmail, useFirstWrong, useSend, type BlockProps, type Send } from "../../block-kit";
import "./forgot-password.css";

type Props = BlockProps & {
  /** Sends the message. Answer the same way whether or not the address has an account. */
  onSend: Send<{ email: string }, "email">;
  /** The heading. */
  title?: string;
  /** What will happen, before people type. */
  about?: ReactNode;
  /** The words on the button. */
  submitText?: string;
  /** The heading once it's sent. */
  sentTitle?: string;
  /** Seconds before it can be sent again. */
  cooldown?: number;
  /** How long the link works, such as 30 minutes. */
  expires?: string;
  /** Where people sign in. Leave it out to hide the link. */
  loginHref?: string;
  /** Filled in to begin with, for example from the sign-in form. */
  defaultEmail?: string;
};

export function ForgotPassword({ onSend, title = "Reset your password", about = "Enter the address you signed up with. We'll send a link to choose a new password.", submitText = "Send the link", sentTitle = "Check your email", cooldown = 45, expires = "30 minutes", loginHref, defaultEmail = "", ...look }: Props) {
  const form = useRef<HTMLFormElement>(null), heading = useRef<HTMLHeadingElement>(null), [email, setEmail] = useState(defaultEmail), [sentTo, setSentTo] = useState(""), [until, setUntil] = useState(0), [left, setLeft] = useState(0), [again, setAgain] = useState(false);
  const { state, error, fields, setFields, run, reset, fixed } = useSend(onSend, "The message wasn't sent. Check your connection, then try again.");
  useFirstWrong(form, fields);
  useEffect(() => { if (sentTo) heading.current?.focus(); }, [sentTo]);
  // It counts against the clock, so it's still right after the tab has slept.
  useEffect(() => {
    if (!until) return;
    const tick = () => { const s = Math.max(0, Math.ceil((until - Date.now()) / 1000)); setLeft(s); if (!s) setUntil(0); };
    tick(); const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [until]);
  async function send(to: string, repeat: boolean) { setAgain(false); if (await run({ email: to })) { setSentTo(to); setAgain(repeat); setUntil(Date.now() + cooldown * 1000); setLeft(cooldown); } }
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!isEmail(email)) return setFields({ email: email.trim() ? "That address isn't complete. It should look like ada@example.com." : "Enter your email address." });
    void send(email.trim(), false);
  }
  const back = loginHref && <p><a href={loginHref}>Back to sign in</a></p>, failed = error && <NoteAlert tone="error" title="Nothing was sent">{error}</NoteAlert>;
  return (
    <section {...block("forgot-password", look)}>
      {sentTo ? (
        <div className="bk-block-form">
          <header><h2 ref={heading} tabIndex={-1}>{sentTitle}</h2><p>If <strong>{sentTo}</strong> has an account with us, a link is on its way. It works for {expires}.</p></header>
          {failed}
          <p className="bk-forgot-password-help">Nothing after a few minutes? Look in your spam folder, or check that the address is right.</p>
          <div className="bk-forgot-password-row">
            <OutlineButton aria-disabled={left > 0 || state === "sending" || undefined} onClick={() => { if (!left && state !== "sending") void send(sentTo, true); }}>{state === "sending" ? "Sending" : left > 0 ? `Send again in ${left}s` : "Send again"}</OutlineButton>
            <button type="button" onClick={() => { setSentTo(""); setUntil(0); setLeft(0); reset(); }}>Use a different address</button>
          </div>
          <p role="status" className="bk-forgot-password-said">{again ? "Sent again. Only the newest link works." : ""}</p>
          {back}
        </div>
      ) : (
        <form ref={form} className="bk-block-form" onSubmit={submit} noValidate>
          <header><h2>{title}</h2><p>{about}</p></header>
          {failed}
          <BasicInput label="Email" type="email" name="email" autoComplete="username" inputMode="email" value={email} error={fields.email} onChange={(e) => { setEmail(e.target.value); fixed("email"); }} />
          <SolidButton type="submit" aria-disabled={state === "sending" || undefined}>{state === "sending" ? "Sending" : submitText}</SolidButton>
          {back}
        </form>
      )}
    </section>
  );
}
