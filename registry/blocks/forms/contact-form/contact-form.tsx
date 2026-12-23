"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { NoteAlert } from "../../../components/alerts/note-alert/note-alert";
import { OutlineButton } from "../../../components/buttons/outline-button/outline-button";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { Select } from "../../../components/forms/select/select";
import { Textarea } from "../../../components/forms/textarea/textarea";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { block, isEmail, useFirstWrong, useSend, type BlockProps, type Send } from "../../block-kit";
import "./contact-form.css";

export type ContactValues = { name: string; email: string; subject?: string; message: string };
type Props = BlockProps & {
  /** Runs when everything looks right. Return { error } or { fields } if it didn't work. */
  onSubmit: Send<ContactValues, "name" | "email" | "subject" | "message">;
  /** The heading. */
  title?: string;
  /** Who reads it, and how long an answer takes. */
  about?: ReactNode;
  /** What it can be about. Leave it out to skip the question. */
  subjects?: string[];
  /** The most characters in a message. */
  maxLength?: number;
  /** The words on the button. */
  submitText?: string;
  /** What happens next, once it's sent. */
  successText?: ReactNode;
};

export function ContactForm({ onSubmit, title = "Write to us", about, subjects, maxLength = 1200, submitText = "Send message", successText = "We'll answer by email, usually within two working days.", ...look }: Props) {
  const empty = { name: "", email: "", subject: "", message: "" }, form = useRef<HTMLFormElement>(null), done = useRef<HTMLDivElement>(null), [values, setValues] = useState(empty);
  const { state, error, fields, setFields, run, reset, fixed } = useSend(onSubmit, "Your message wasn't sent. It's still here, so you can try again in a moment.");
  useFirstWrong(form, fields);
  const set = (key: keyof typeof empty) => (event: { target: { value: string } }) => { setValues({ ...values, [key]: event.target.value }); fixed(key); }, over = values.message.length - maxLength, close = values.message.length > maxLength * 0.8;
  async function submit(event: FormEvent) {
    event.preventDefault();
    const wrong = {
      ...(values.name.trim() ? {} : { name: "Tell us your name." }),
      ...(isEmail(values.email) ? {} : { email: values.email.trim() ? "That address isn't complete. It should look like ada@example.com." : "Enter an address we can answer." }),
      ...(subjects?.length && !values.subject ? { subject: "Choose the closest one." } : {}),
      ...(!values.message.trim() ? { message: "Write your message." } : over > 0 ? { message: `That's ${over} characters too long.` } : {}),
    };
    if (Object.keys(wrong).length) return setFields(wrong);
    if (await run({ name: values.name.trim(), email: values.email.trim(), ...(subjects?.length ? { subject: values.subject } : {}), message: values.message.trim() })) requestAnimationFrame(() => done.current?.focus());
  }
  return (
    <section {...block("contact-form", look)}>
      {state === "sent" ? (
        <div className="bk-block-form" ref={done} tabIndex={-1} role="status">
          <header><h2>Your message is on its way</h2><p>{successText}</p></header>
          <blockquote>{values.message.trim()}</blockquote>
          <div><OutlineButton onClick={() => { setValues({ ...empty, name: values.name, email: values.email }); reset(); }}>Write another</OutlineButton></div>
        </div>
      ) : (
        <form ref={form} className="bk-block-form" onSubmit={submit} noValidate>
          <header><h2>{title}</h2>{about && <p>{about}</p>}</header>
          {error && <NoteAlert tone="error" title="Not sent">{error}</NoteAlert>}
          <div className="bk-contact-form-pair">
            <BasicInput label="Name" name="name" autoComplete="name" value={values.name} error={fields.name} onChange={set("name")} />
            <BasicInput label="Email" type="email" name="email" autoComplete="email" inputMode="email" value={values.email} error={fields.email} onChange={set("email")} />
          </div>
          {subjects && subjects.length > 0 && <Select label="What is it about?" name="subject" placeholder="Choose one" options={subjects.map((s) => ({ value: s, label: s }))} value={values.subject} error={fields.subject} onChange={set("subject")} />}
          <Textarea label="Message" name="message" rows={6} value={values.message} error={fields.message} hint={over > 0 ? `${over} characters too many.` : close ? `${-over} characters left.` : `Up to ${maxLength.toLocaleString("en")} characters.`} onChange={set("message")} />
          <div><SolidButton type="submit" aria-disabled={state === "sending" || undefined}>{state === "sending" ? "Sending" : submitText}</SolidButton></div>
        </form>
      )}
    </section>
  );
}
