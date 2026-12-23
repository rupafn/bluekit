"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { NoteAlert } from "../../../components/alerts/note-alert/note-alert";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { Checkbox } from "../../../components/forms/checkbox/checkbox";
import { PasswordField } from "../../../components/forms/password-field/password-field";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { block, isEmail, useFirstWrong, useSend, type BlockProps, type Send } from "../../block-kit";
import "./login-form.css";

export type LoginValues = { email: string; password: string; remember: boolean };
type Props = BlockProps & {
  /** Runs when both fields look right. Return { error } or { fields } if it didn't work. */
  onSubmit: Send<LoginValues, "email" | "password">;
  /** The heading. */
  title?: string;
  /** A line under the heading, such as what people get back to. */
  about?: ReactNode;
  /** The words on the button. */
  submitText?: string;
  /** Said once it has worked, while your next page loads. */
  successText?: string;
  /** Offers to keep people signed in on this device. */
  remember?: boolean;
  /** Where people go to reset their password. Leave it out to hide the link. */
  forgotHref?: string;
  /** Where people go to make an account. Leave it out to hide the link. */
  registerHref?: string;
  /** The question before that link. */
  registerText?: string;
  /** Filled in to begin with, for example after registration. */
  defaultEmail?: string;
};

export function LoginForm({ onSubmit, title = "Sign in", about, submitText = "Sign in", successText = "You're signed in. Taking you there.", remember = true, forgotHref, registerHref, registerText = "New here?", defaultEmail = "", ...look }: Props) {
  const form = useRef<HTMLFormElement>(null), [email, setEmail] = useState(defaultEmail), [password, setPassword] = useState(""), [keep, setKeep] = useState(false);
  const { state, error, fields, setFields, run, fixed } = useSend(onSubmit, "We couldn't reach the server, so you're not signed in. Check your connection, then try again.");
  useFirstWrong(form, fields);
  function submit(event: FormEvent) {
    event.preventDefault();
    if (state !== "idle") return;
    const wrong = { ...(isEmail(email) ? {} : { email: email.trim() ? "That address isn't complete. It should look like ada@example.com." : "Enter your email address." }), ...(password ? {} : { password: "Enter your password." }) };
    if (Object.keys(wrong).length) return setFields(wrong);
    void run({ email: email.trim(), password, remember: keep });
  }
  return (
    <section {...block("login-form", look)}>
      <form ref={form} onSubmit={submit} noValidate>
        <header><h2>{title}</h2>{about && <p>{about}</p>}</header>
        {error && <NoteAlert tone="error" title="You're not signed in">{error}</NoteAlert>}
        {state === "sent" && <NoteAlert tone="success" title={successText} />}
        <BasicInput label="Email" type="email" name="email" autoComplete="username" inputMode="email" value={email} error={fields.email} onChange={(e) => { setEmail(e.target.value); fixed("email"); }} />
        <div className="bk-login-form-password">
          <PasswordField label="Password" name="password" value={password} error={fields.password} onChange={(e) => { setPassword(e.target.value); fixed("password"); }} />
          {forgotHref && <a href={forgotHref}>Forgot password?</a>}
        </div>
        {remember && <Checkbox label="Keep me signed in on this device" name="remember" checked={keep} onChange={(e) => setKeep(e.target.checked)} />}
        <SolidButton type="submit" aria-disabled={state !== "idle" || undefined}>{state === "sending" ? "Signing in" : submitText}</SolidButton>
        {registerHref && <p className="bk-login-form-else">{registerText} <a href={registerHref}>Create an account</a></p>}
      </form>
    </section>
  );
}
