"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { FlowerHead } from "../../../bloom/bloom-flower";
import { Grown } from "../../../bloom/bloom-plant";
import { Stamp } from "../../../bloom/bloom-stamp";
import { daffodil } from "../../../bloom/plant-daffodil";
import { NoteAlert } from "../../../components/alerts/note-alert/note-alert";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { Textarea } from "../../../components/forms/textarea/textarea";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { isEmail, useFirstWrong, useSend, type Send } from "../../block-kit";
import { useBloom, type BloomProps } from "../../bloom-block";
import "./bloom-contact-form.css";

export type LetterValues = { name: string; email: string; subject: string; message: string };
type Props = BloomProps & {
  /** Runs when everything looks right. Return { error } or { fields } if it didn't work. */
  onSubmit: Send<LetterValues, keyof LetterValues>;
  /** Who it's to. It opens the letter. */
  title?: string;
  /** Who reads it, and when they answer. */
  about?: ReactNode;
  /** Asks for a subject. */
  subject?: boolean;
  /** The most characters in a message. */
  maxLength?: number;
  /** The words on the button. */
  submitText?: string;
  /** The heading once it's sent. */
  successTitle?: string;
  /** What happens next, once it's sent. */
  successText?: ReactNode;
  /** Puts the letter in an envelope once it's sent. */
  envelope?: boolean;
};

export function BloomContactForm({ onSubmit, title = "Dear you,", about, subject = true, maxLength = 1500, submitText = "Send the letter", successTitle = "It's in the post", successText = "We'll write back by email, usually within two days.", envelope = true, ...look }: Props) {
  const empty: LetterValues = { name: "", email: "", subject: "", message: "" }, id = useId(), { outer, drawn, less, still } = useBloom("bloom-contact-form", look), form = useRef<HTMLFormElement>(null), done = useRef<HTMLDivElement>(null), [values, setValues] = useState(empty);
  const { state, error, fields, setFields, run, reset, fixed } = useSend<LetterValues, keyof LetterValues>(onSubmit, "Your letter wasn't sent. It's still here, so you can try again in a moment."); useFirstWrong(form, fields);
  const over = values.message.length - maxLength, set = (key: keyof LetterValues) => (e: { target: { value: string } }) => { setValues({ ...values, [key]: e.target.value }); fixed(key); };
  async function submit(event: FormEvent) {
    event.preventDefault();
    const wrong = { ...(values.name.trim() ? {} : { name: "Sign it with your name." }), ...(isEmail(values.email) ? {} : { email: values.email.trim() ? "That address isn't complete. It should look like ada@example.com." : "Leave an address we can answer." }), ...(subject && !values.subject.trim() ? { subject: "Say what it's about, in a few words." } : {}), ...(!values.message.trim() ? { message: "The letter is still empty." } : over > 0 ? { message: `That's ${over} characters too long.` } : {}) };
    if (Object.keys(wrong).length) return setFields(wrong);
    if (await run({ name: values.name.trim(), email: values.email.trim(), subject: values.subject.trim(), message: values.message.trim() })) requestAnimationFrame(() => done.current?.focus());
  }
  return (
    <section {...outer} aria-labelledby={`${id}-title`}>
      <div className="bk-bloom-contact-form-in">
        {state === "sent" ? (
          <div ref={done} className="bk-bloom-contact-form-sent" tabIndex={-1} role="status">
            {drawn && envelope && <svg viewBox="0 0 320 262" aria-hidden="true" data-still={still || undefined}>
              <path d="M10 92H310V250H10Z" className="bk-bloom-contact-form-inside" /><path d="M10 92L160 4L310 92Z" className="bk-bloom-contact-form-up" />
              <g className="bk-bloom-contact-form-letter"><path d="M34 12H286V160H34Z" /><path d="M56 42H170M56 66H262M56 88H262M56 110H238M56 132H250" /></g>
              <path d="M10 92L152 178Q160 183 168 178L310 92V250H10Z" className="bk-bloom-contact-form-front" /><path d="M10 250L140 168M310 250L180 168" className="bk-bloom-contact-form-fold" />
              <path d="M10 92L152 178Q160 183 168 178L310 92Z" className="bk-bloom-contact-form-flap" />
              <g className="bk-bloom-contact-form-seal" transform="translate(160 176)"><circle r="19" /><g transform="scale(0.13)"><FlowerHead kind="blossom" line={7} duration={0} /></g></g>
            </svg>}
            <h2 id={`${id}-title`}>{successTitle}</h2>
            <div className="bk-bloom-contact-form-about">{successText}</div>
            <blockquote>{values.message.trim()}</blockquote>
            <button type="button" className="bk-bloom-plain" onClick={() => { setValues({ ...empty, name: values.name, email: values.email }); reset(); }}>Write another</button>
          </div>
        ) : (
          <form ref={form} onSubmit={submit} noValidate>
            <header>
              <div><h2 id={`${id}-title`}>{title}</h2>{about && <div className="bk-bloom-contact-form-about">{about}</div>}</div>
              {drawn && <Stamp className="bk-bloom-contact-form-stamp"><g transform="translate(0 -4) scale(0.4)"><FlowerHead kind="blossom" seed={2} line={3} duration={0} /></g></Stamp>}
            </header>
            {error && <NoteAlert tone="error" title="Not sent">{error}</NoteAlert>}
            <Textarea label="Your message" name="message" rows={7} value={values.message} error={fields.message} hint={over > -200 ? (over > 0 ? `${over} characters too many.` : `${-over} characters left.`) : `Up to ${maxLength.toLocaleString("en-GB")} characters.`} onChange={set("message")} />
            {subject && <BasicInput label="What it's about" name="subject" maxLength={120} value={values.subject} error={fields.subject} onChange={set("subject")} />}
            <div className="bk-bloom-contact-form-who"><BasicInput label="From" name="name" autoComplete="name" value={values.name} error={fields.name} onChange={set("name")} /><BasicInput label="Your email" type="email" name="email" autoComplete="email" inputMode="email" value={values.email} error={fields.email} onChange={set("email")} /></div>
            <div><SolidButton type="submit" aria-disabled={state === "sending" || undefined}>{state === "sending" ? "Sending" : submitText}</SolidButton></div>
          </form>
        )}
        {drawn && !less && <svg className="bk-bloom-contact-form-plant" viewBox="-165 -500 290 500" aria-hidden="true"><Grown drawing={daffodil} height={490} seed={3} line={1.5} /></svg>}
      </div>
    </section>
  );
}
