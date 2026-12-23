"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { block, isEmail, useFirstWrong, useSend, type BlockProps, type Send } from "../../block-kit";
import "./newsletter-subscription.css";

type Props = BlockProps & {
  /** Runs when the address looks right. Return { error } or { fields } if it didn't work. */
  onSubscribe: Send<{ email: string }, "email">;
  /** The heading. */
  title: string;
  /** What people get, and how often. */
  about: ReactNode;
  /** The words on the button. */
  submitText?: string;
  /** What happens to the address. */
  privacy?: ReactNode;
  /** Said once it has worked. */
  successText?: string;
  /** Issues people can read before they decide. */
  issues?: { title: string; date: string; href?: string }[];
  /** The heading over those issues. */
  issuesTitle?: string;
  /** Beside each other, or in one narrow column. */
  layout?: "inline" | "stacked";
};

export function NewsletterSubscription({ onSubscribe, title, about, submitText = "Subscribe", privacy = "One email a week. Leave whenever you like.", successText = "Nearly there. Open the message we've just sent, and confirm your address.", issues = [], issuesTitle = "Read one first", layout = "inline", ...look }: Props) {
  const id = useId(), form = useRef<HTMLFormElement>(null), [email, setEmail] = useState("");
  const { state, error, fields, setFields, run, fixed } = useSend(onSubscribe, "That didn't go through, and your address wasn't saved. Please try again.");
  useFirstWrong(form, fields);
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!isEmail(email)) return setFields({ email: email.trim() ? "That address isn't complete. It should look like ada@example.com." : "Enter your email address." });
    void run({ email: email.trim() });
  }
  return (
    <section {...block("newsletter-subscription", look)} data-layout={layout} aria-labelledby={`${id}-title`}>
      <div className="bk-newsletter-subscription-in">
        <div>
          <h2 id={`${id}-title`}>{title}</h2>
          <p className="bk-newsletter-subscription-about">{about}</p>
          <div aria-live="polite">{state === "sent" ? <p className="bk-newsletter-subscription-done">{successText}</p> : (
            <form ref={form} onSubmit={submit} noValidate>
              <BasicInput label="Email" type="email" name="email" autoComplete="email" inputMode="email" value={email} error={fields.email || error} onChange={(e) => { setEmail(e.target.value); fixed("email"); }} />
              <SolidButton type="submit" aria-disabled={state === "sending" || undefined}>{state === "sending" ? "Subscribing" : submitText}</SolidButton>
              {privacy && <p>{privacy}</p>}
            </form>
          )}</div>
        </div>
        {issues.length > 0 && <div><h3>{issuesTitle}</h3><ol>{issues.map((issue) => <li key={issue.title}>{issue.href ? <a href={issue.href}>{issue.title}</a> : <span>{issue.title}</span>}<small>{issue.date}</small></li>)}</ol></div>}
      </div>
    </section>
  );
}
