"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { NoteAlert } from "../../../components/alerts/note-alert/note-alert";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { Checkbox } from "../../../components/forms/checkbox/checkbox";
import { PasswordField } from "../../../components/forms/password-field/password-field";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { block, Icon, isEmail, unseen, useFirstWrong, useSend, type BlockProps, type Send } from "../../block-kit";
import "./registration-form.css";

export type RegistrationValues = { name: string; email: string; password: string };
export type PasswordRule = { text: string; /** A pattern the password has to match. */ pattern: string };
type Props = BlockProps & {
  /** Runs when everything looks right. Return { error } or { fields } if it didn't work. */
  onSubmit: Send<RegistrationValues, "name" | "email" | "password">;
  /** The heading. */
  title?: string;
  /** A line under the heading. */
  about?: ReactNode;
  /** The words on the button. */
  submitText?: string;
  /** What to do next, once it has worked. */
  successText?: string;
  /** What a password needs. Length does more for safety than symbols do. */
  rules?: PasswordRule[];
  /** Where your terms are. Leave it out if there's nothing to agree to. */
  termsHref?: string;
  /** Where your privacy notice is. */
  privacyHref?: string;
  /** Where people sign in. Leave it out to hide the link. */
  loginHref?: string;
};

export function RegistrationForm({ onSubmit, title = "Create your account", about, submitText = "Create account", successText = "Check your email to confirm the address.", rules = [{ text: "12 characters or more", pattern: "^.{12,}$" }], termsHref, privacyHref, loginHref, ...look }: Props) {
  const id = useId(), form = useRef<HTMLFormElement>(null), done = useRef<HTMLDivElement>(null), [name, setName] = useState(""), [email, setEmail] = useState(""), [password, setPassword] = useState(""), [agreed, setAgreed] = useState(false), [asked, setAsked] = useState(false);
  const { state, error, fields, setFields, run, fixed } = useSend(onSubmit, "We couldn't reach the server, so your account isn't made yet. What you typed is still here.");
  useFirstWrong(form, fields);
  const met = rules.map((rule) => new RegExp(rule.pattern, "u").test(password)), needsYes = Boolean(termsHref) && !agreed;
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (state === "sending") return;
    const wrong = {
      ...(name.trim() ? {} : { name: "Enter your name, the way you'd like to see it." }),
      ...(isEmail(email) ? {} : { email: email.trim() ? "That address isn't complete. It should look like ada@example.com." : "Enter your email address." }),
      ...(met.every(Boolean) ? {} : { password: password ? "This password still needs the things listed below." : "Choose a password." }),
    };
    setAsked(true);
    if (Object.keys(wrong).length) return setFields(wrong);
    if (needsYes) return form.current?.querySelector<HTMLElement>('[name="terms"]')?.focus();
    if (await run({ name: name.trim(), email: email.trim(), password })) requestAnimationFrame(() => done.current?.focus());
  }
  if (state === "sent") return <section {...block("registration-form", look)}><div ref={done} className="bk-block-form" tabIndex={-1} role="status"><header><h2>Your account is ready</h2><p>{successText}</p></header></div></section>;
  return (
    <section {...block("registration-form", look)}>
      <form ref={form} className="bk-block-form" onSubmit={submit} noValidate>
        <header><h2>{title}</h2>{about && <p>{about}</p>}</header>
        {error && <NoteAlert tone="error" title="Your account wasn't made">{error}</NoteAlert>}
        <BasicInput label="Full name" name="name" autoComplete="name" value={name} error={fields.name} onChange={(e) => { setName(e.target.value); fixed("name"); }} />
        <BasicInput label="Email" type="email" name="email" autoComplete="email" inputMode="email" value={email} error={fields.email} onChange={(e) => { setEmail(e.target.value); fixed("email"); }} />
        <div>
          <PasswordField label="Password" name="password" autoComplete="new-password" value={password} error={fields.password} onChange={(e) => { setPassword(e.target.value); fixed("password"); }} />
          <ul className="bk-registration-form-rules" aria-label="Your password needs">{rules.map((rule, i) => <li key={rule.text} data-met={met[i] || undefined}><Icon size={16} d={met[i] ? "M4.5 10.6l3.6 3.7 7.4-8.4" : "M6 10h8"} />{rule.text}<span style={unseen}>{met[i] ? ", done" : ", not yet"}</span></li>)}</ul>
        </div>
        {termsHref && <div className="bk-registration-form-terms">
          <Checkbox name="terms" checked={agreed} aria-invalid={(asked && needsYes) || undefined} aria-describedby={asked && needsYes ? `${id}-terms` : undefined} onChange={(e) => setAgreed(e.target.checked)} label={<>I agree to the <a href={termsHref}>terms</a>{privacyHref && <> and have read the <a href={privacyHref}>privacy notice</a></>}</>} />
          {asked && needsYes && <p id={`${id}-terms`} role="alert">Tick this to create an account.</p>}
        </div>}
        <SolidButton type="submit" aria-disabled={state === "sending" || undefined}>{state === "sending" ? "Creating your account" : submitText}</SolidButton>
        {loginHref && <p className="bk-registration-form-else">Have an account already? <a href={loginHref}>Sign in</a></p>}
      </form>
    </section>
  );
}
